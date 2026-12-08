window.PG2 = window.PG2 || {};

window.PG2.BikePhysics = function (bikeSpec, exhaustSpec, gearboxMode) {
  this.bike = bikeSpec;
  this.exhaust = exhaustSpec;
  this.gearbox = gearboxMode || 'auto';
  this.reset();
};

window.PG2.BikePhysics.prototype.setSpecs = function (bikeSpec, exhaustSpec, gearboxMode) {
  this.bike = bikeSpec;
  this.exhaust = exhaustSpec;
  this.gearbox = gearboxMode || 'auto';
};

window.PG2.BikePhysics.prototype.reset = function () {
  this.x = 2.0; // start in right-side fast lane
  this.z = 0;
  this.vx = 0;
  this.speed = 0; // m/s forward
  this.speedKmh = 0;
  this.distanceM = 0;

  this.gear = 1;
  this.rpm = this.bike.idleRpm;
  this.shiftCooldown = 0;
  this.isLimiter = false;
  this.backfireTimer = 0;

  // Pitch in degrees: >0 wheelie, <0 RL/stoppie
  this.pitch = 0;
  this.pitchVel = 0;
  this.lean = 0;
  this.steerAngle = 0;

  this.rearWheelSpin = 0;
  this.frontWheelSpin = 0;

  // Suspension
  this.forkCompression = 0;
  this.forkVel = 0;

  // Controls telemetry
  this.throttle = 0;
  this.rearBrake = 0;
  this.frontBrake = 0;
  this.clutch = 0;
  this.tireSlip = 0;
  this.prevClutch = false;

  // Stunts
  this.isWheelie = false;
  this.isScraping = false;
  this.isStoppie = false;
  this.noHandBlend = 0;
  this.standBlend = 0;

  // Scoring & Combos
  this.score = 0;
  this.sessionMoney = 0;
  this.comboActive = false;
  this.comboPoints = 0;
  this.comboMult = 1.0;
  this.comboTime = 0;
  this.comboDist = 0;
  this.comboLabel = '';
  this.comboGrace = 0;

  // Crash state
  this.crashed = false;
  this.crashReason = '';
  this.crashDetail = '';
  this.lostComboPoints = 0;

  // Event callback queue
  this.events = [];
};

window.PG2.BikePhysics.prototype.pushEvent = function (text, bonusPoints, moneyBonus) {
  this.events.push({ text: text, bonusPoints: bonusPoints || 0, moneyBonus: moneyBonus || 0 });
};

window.PG2.BikePhysics.prototype.shiftUp = function () {
  if (this.gear < this.bike.gears) {
    this.gear++;
    this.shiftCooldown = 0.25;
  }
};

window.PG2.BikePhysics.prototype.shiftDown = function () {
  if (this.gear > 1) {
    this.gear--;
    this.shiftCooldown = 0.25;
  }
};

window.PG2.BikePhysics.prototype.update = function (dt, input, traffic, mode) {
  if (this.crashed) {
    this.speed = Math.max(0, this.speed - 14 * dt);
    this.speedKmh = this.speed * 3.6;
    this.rpm += (this.bike.idleRpm - this.rpm) * Math.min(1, dt * 6);
    this.isLimiter = false;
    this.isScraping = false;
    return;
  }

  const b = this.bike;
  this.shiftCooldown = Math.max(0, this.shiftCooldown - dt);
  this.backfireTimer = Math.max(0, this.backfireTimer - dt);

  const rawThrottle = input.throttle ? 1 : 0;
  const rawRearBrake = input.rbrake ? 1 : 0;
  const rawFrontBrake = input.fbrake ? 1 : 0;
  const rawClutch = input.clutch ? 1 : 0;
  const revCut = !!input.rev;

  this.throttle += (rawThrottle - this.throttle) * Math.min(1, dt * 14);
  this.rearBrake += (rawRearBrake - this.rearBrake) * Math.min(1, dt * 16);
  this.frontBrake += (rawFrontBrake - this.frontBrake) * Math.min(1, dt * 14);
  this.clutch = rawClutch;

  const maxSpeedMs = b.maxSpeedKmh / 3.6;
  const gearRatio = b.gearRatios[Math.max(1, this.gear)] || 1.0;

  // Auto gearbox logic
  if (this.gearbox === 'auto' && this.shiftCooldown <= 0 && !revCut) {
    if (this.rpm > b.redlineRpm * 0.94 && this.gear < b.gears && this.throttle > 0.3) {
      this.gear++;
      this.shiftCooldown = 0.35;
    } else if (this.rpm < b.redlineRpm * 0.36 && this.gear > 1 && this.pitch < 20) {
      this.gear--;
      this.shiftCooldown = 0.3;
    }
  }

  // Wheel-coupled target RPM
  const speedRatio = this.speed / maxSpeedMs;
  const wheelRpm = b.idleRpm + speedRatio * (b.redlineRpm - b.idleRpm) * (gearRatio / b.gearRatios[b.gears]) * 1.15;

  // RPM calculation
  if (revCut || (rawClutch && rawThrottle > 0.2)) {
    const revSpeed = b.cylinders === 4 ? 26000 : 19000;
    this.rpm = Math.min(b.maxRpm, this.rpm + revSpeed * dt);
  } else {
    const targetRpm = Math.max(b.idleRpm, Math.min(b.maxRpm, wheelRpm + this.throttle * 1100));
    const lerpRate = rawThrottle ? 9 : 6;
    this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * lerpRate);
  }

  // Rev limiter detection ("Randandan")
  this.isLimiter = revCut || this.rpm >= b.maxRpm * 0.965;
  if (this.isLimiter) {
    this.rpm = b.maxRpm - 380 + Math.sin(performance.now() * 0.085) * 320;
    if (Math.random() < dt * (8 + this.exhaust.popChance * 14)) {
      this.backfireTimer = 0.075;
    }
  }

  // Longitudinal Acceleration & Braking
  const rpmFactor = 0.45 + 0.55 * Math.sin(Math.min(1, this.rpm / b.redlineRpm) * Math.PI * 0.78);
  const clutchDriveSlip = rawClutch ? 0.82 : 1.0; // clutch slip still launches forward smoothly!
  const driveAccel = !revCut
    ? this.throttle * b.enginePower * (4.4 + gearRatio * 2.55) * rpmFactor * clutchDriveSlip
    : 0;

  // Aero drag + rolling resistance + engine braking
  const drag = 0.0018 * this.speed * this.speed + 0.35;
  const engineBrake = (1 - this.throttle) * (this.speed > 1 ? 1.5 : 0);
  const rearBrakeDecel = this.rearBrake * (this.pitch > 14 ? 5.2 : 9.8);
  const frontBrakeDecel = (this.pitch < 6) ? this.frontBrake * 15.5 : 0;

  let accel = driveAccel - drag - engineBrake - rearBrakeDecel - frontBrakeDecel;
  if (this.isScraping) {
    accel -= 1.8; // tail scrape friction
  }

  this.speed = Math.max(0, Math.min(maxSpeedMs * 1.04, this.speed + accel * dt));
  if (this.speed < 0.05 && this.throttle < 0.05) this.speed = 0;
  this.speedKmh = this.speed * 3.6;

  // Tire screech slip estimation
  this.tireSlip = (this.speedKmh > 25 && (this.frontBrake > 0.6 || (this.rearBrake > 0.7 && this.pitch < 8))) ? 0.85 : 0;

  // --- REALISTIC WHEELIE / GRAU PITCH DYNAMICS ---
  // Balance point ("Ponto Zero"): ~62 degrees
  const balanceAngle = 62.0;
  const pitchRad = this.pitch * (Math.PI / 180);

  // Gravity restoring torque: pulls down below balanceAngle, pulls BACKWARD past balanceAngle!
  let pitchAccel = 0;
  if (this.pitch >= 0) {
    const gravDeg = balanceAngle - this.pitch; // positive below 62°, negative past 62°
    // Strong gravity pull when low, gentle near sweet spot (balance point), pulls backward past 65°!
    const gravityForce = Math.sin(gravDeg * (Math.PI / 180)) * 96;
    pitchAccel -= gravityForce;

    // Engine wheelie lift torque (strongest in lower gears & with throttle)
    const speedLiftFactor = Math.max(0.28, 1.0 - (this.speedKmh / (b.maxSpeedKmh * 1.05)) * 0.62);
    const gearLift = Math.min(1.65, 0.55 + gearRatio * 0.38);
    let liftTorque = this.throttle * b.wheelieTorque * gearLift * speedLiftFactor * 74;

    // Holding Space (Clutch / Pull up) adds rider body-pull + clutch slip boost!
    if (input.clutch && (this.speedKmh > 3 || this.throttle > 0.1)) {
      liftTorque += 78 * b.wheelieTorque;
    }

    // Clutch-release kick ("Queimada de Embreagem")
    if (this.prevClutch && !input.clutch && this.throttle > 0.3) {
      this.pitchVel += 38 * b.wheelieTorque;
    }

    // Once near balance point, throttle gives smooth fine control instead of instant flip
    const nearBalanceDamp = this.pitch > 50 ? 0.62 : 1.0;
    pitchAccel += liftTorque * nearBalanceDamp;

    // Rear brake ("Freio no Pé") — essential realistic wheelie saver!
    if (this.rearBrake > 0.05 && this.pitch > 2) {
      const brakePitchDown = this.rearBrake * (148 * b.wheelieControl);
      pitchAccel -= brakePitchDown;
      if (this.pitchVel > 0) {
        this.pitchVel *= Math.max(0, 1 - dt * 6.5 * this.rearBrake);
      }
    }

    // Stunt weight shift: Standing on seat slightly raises CG, No-Hand reduces pull authority slightly
    if (input.stand && this.pitch > 22) {
      pitchAccel += 4.5;
    }

    // Tail scrape contact cushion (73° - 84°): plate/rabeta touches asphalt & resists further rotation slightly
    if (this.pitch >= 73 && this.pitch <= 85 && this.speedKmh > 12) {
      this.isScraping = true;
      if (this.pitchVel > 0) {
        pitchAccel -= (this.pitch - 72) * 5.2;
      }
    } else {
      this.isScraping = false;
    }

    // Natural rotational damping (gyroscopic wheel stability + rider body damping)
    const gyroDamp = 2.6 + (this.speedKmh / 160) * 1.4;
    pitchAccel -= this.pitchVel * gyroDamp;

    // RL / Stoppie initiation when flat on the ground & braking front hard
    if (this.pitch <= 0.5 && this.frontBrake > 0.5 && this.speedKmh > 20) {
      this.pitchVel -= this.frontBrake * 78 * dt * 6;
    }
  } else {
    // Negative pitch: RL / Stoppie!
    this.isScraping = false;
    const stoppieLift = (this.frontBrake > 0.2 && this.speedKmh > 8)
      ? -this.frontBrake * Math.min(1, this.speedKmh / 35) * 115
      : 0;
    const stoppieGravity = Math.abs(this.pitch) < 42 ? 68 : -30;
    pitchAccel = stoppieLift + stoppieGravity - this.pitchVel * 3.8;
  }

  this.pitchVel += pitchAccel * dt;
  this.pitchVel = Math.max(-130, Math.min(130, this.pitchVel));
  const prevPitch = this.pitch;
  this.pitch += this.pitchVel * dt;

  // Ground impact when coming down from wheelie
  if (prevPitch > 1 && this.pitch <= 0 && this.frontBrake < 0.4) {
    const impact = Math.abs(this.pitchVel);
    this.pitch = 0;
    this.pitchVel = 0;
    // Compress front fork suspension realistically!
    this.forkVel += Math.min(1.6, impact * 0.016);
  }
  // Coming down from stoppie
  if (prevPitch < -1 && this.pitch >= 0 && !input.clutch) {
    this.pitch = 0;
    this.pitchVel = 0;
  }

  // Loop-out Crash check (Virou de costas > 88° or Endo > -48°)
  if (this.pitch > 88.5) {
    this.triggerCrash('VIROU DE COSTAS!', 'Passou do ponto de equilíbrio! Dê toques no Freio Traseiro (S) acima de 65°.');
    return;
  }
  if (this.pitch < -48) {
    this.triggerCrash('CAPOTOU NO RL!', 'Segurou demais o freio dianteiro (F) e passou por cima do guidão.');
    return;
  }

  // Front fork spring-damper simulation
  const forkTarget = this.frontBrake * 0.08 * Math.min(1, this.speedKmh / 40);
  const forkForce = (forkTarget - this.forkCompression) * 58 - this.forkVel * 11;
  this.forkVel += forkForce * dt;
  this.forkCompression = Math.max(-0.04, Math.min(0.14, this.forkCompression + this.forkVel * dt));

  // --- LATERAL STEERING & LEAN ---
  const steerInput = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  const steerAuth = this.pitch > 20 ? 0.55 : 1.0; // trickier to steer steeply during wheelie
  const speedSteerFactor = Math.min(1, this.speedKmh / 24);
  const targetVx = steerInput * (6.2 + Math.min(4.2, this.speedKmh * 0.032)) * steerAuth * speedSteerFactor;
  this.vx += (targetVx - this.vx) * Math.min(1, dt * 8.5);
  this.x += this.vx * dt;

  // Keep inside avenue curbs (-7.1 to +7.1)
  const limitX = 7.15;
  if (this.x < -limitX) {
    this.x = -limitX;
    this.vx = Math.max(0, this.vx);
  } else if (this.x > limitX) {
    this.x = limitX;
    this.vx = Math.min(0, this.vx);
  }

  const targetLean = (this.vx / 10) * 0.44 * (this.pitch > 30 ? 0.45 : 1.0);
  this.lean += (targetLean - this.lean) * Math.min(1, dt * 9);
  const targetSteer = -steerInput * 0.22 * (1 - Math.min(0.7, this.speedKmh / 140));
  this.steerAngle += (targetSteer - this.steerAngle) * Math.min(1, dt * 11);

  // Move forward along -Z
  const dz = this.speed * dt;
  this.z -= dz;
  this.distanceM += dz;

  // Wheel rotational speeds (rad/s)
  this.rearWheelSpin = this.speed / b.rearWheelR;
  if (this.pitch > 5) {
    // Front wheel spins down gently in the air!
    this.frontWheelSpin = Math.max(0, this.frontWheelSpin - 4.5 * dt);
  } else {
    this.frontWheelSpin = this.speed / b.frontWheelR;
  }

  // Rider stunt pose blending
  const canStunt = this.pitch > 22 && this.speedKmh > 12;
  const targetNoHand = (canStunt && input.hand) ? 1 : 0;
  const targetStand = (canStunt && input.stand) ? 1 : 0;
  this.noHandBlend += (targetNoHand - this.noHandBlend) * Math.min(1, dt * 7);
  this.standBlend += (targetStand - this.standBlend) * Math.min(1, dt * 6);

  // --- TRAFFIC COLLISION & NEAR-MISS ("FINA") ---
  if (mode === 'avenida' && traffic) {
    for (let i = 0; i < traffic.length; i++) {
      const car = traffic[i];
      const dzCar = Math.abs(car.mesh.position.z - this.z);
      const dxCar = Math.abs(car.mesh.position.x - this.x);

      // Direct collision check
      if (dzCar < (car.length * 0.5 + 0.72) && dxCar < (car.width * 0.5 + 0.34)) {
        this.triggerCrash('BATEU NO TRÂNSITO!', 'Cuidado no corredor! Use A e D para desviar dos carros.');
        return;
      }

      // Near-miss ("Fina") check
      if (!car.nearMissAwarded && dzCar < 2.2 && dxCar < (car.width * 0.5 + 1.25) && this.speedKmh > 42) {
        car.nearMissAwarded = true;
        const inWheelie = this.pitch > 18;
        const pts = inWheelie ? 500 : 220;
        const label = inWheelie ? '🔥 FINA NO GRAU! +500' : '⚡ FINA NO CORREDOR! +220';
        if (this.comboActive) {
          this.comboPoints += pts;
          this.comboMult = Math.min(8.0, this.comboMult + 0.35);
        } else {
          this.score += pts;
          this.sessionMoney += Math.round(pts * 0.25);
        }
        this.pushEvent(label, pts, Math.round(pts * 0.25));
      }
    }
  }

  // --- WHEELIE & STUNT COMBO SCORING ---
  this.isWheelie = this.pitch >= 16 && this.speedKmh >= 10;
  this.isStoppie = this.pitch <= -10 && this.speedKmh >= 6;

  if (this.isWheelie || this.isStoppie) {
    this.comboActive = true;
    this.comboGrace = 0.55;
    this.comboTime += dt;
    this.comboDist += dz;

    let rate = 55;
    let label = 'GRAU LIMPO';

    if (this.isStoppie) {
      rate = 95;
      label = 'RL / STOPPIE!';
    } else {
      if (this.isScraping) {
        rate = 185;
        label = '🔥 RASPANDO A PLACA!';
      } else if (this.pitch >= 52 && this.pitch <= 73) {
        rate = 115;
        label = '⭐ PONTO ZERO PERFEITO';
      } else if (this.pitch >= 36) {
        rate = 82;
        label = 'GRAU ALTO';
      }

      const extras = [];
      if (this.noHandBlend > 0.5) { rate *= 1.45; extras.push('SEM MÃO'); }
      if (this.standBlend > 0.5) { rate *= 1.55; extras.push('EM PÉ'); }
      if (this.isLimiter) { rate *= 1.25; extras.push('CORTE'); }
      if (this.x < -0.3) { rate *= 1.25; extras.push('CONTRAMÃO'); }
      if (extras.length > 0) {
        label += ' + ' + extras.join(' + ');
      }
    }

    const speedBonus = 0.7 + Math.min(2.0, this.speedKmh / 65);
    this.comboPoints += rate * speedBonus * dt;
    this.comboMult = Math.min(8.0, 1.0 + this.comboTime * 0.16 + (this.isScraping ? 0.3 : 0));
    this.comboLabel = label;
  } else if (this.comboActive) {
    this.comboGrace -= dt;
    if (this.comboGrace <= 0) {
      // Bank combo safely!
      const totalBanked = Math.round(this.comboPoints * this.comboMult);
      if (totalBanked >= 40) {
        const cash = Math.max(10, Math.round(totalBanked * 0.22));
        this.score += totalBanked;
        this.sessionMoney += cash;
        this.pushEvent('GRAU COMPLETADO! +' + totalBanked.toLocaleString('pt-BR') + ' pts (+R$ ' + cash + ')', totalBanked, cash);
      }
      this.comboActive = false;
      this.comboPoints = 0;
      this.comboMult = 1.0;
      this.comboTime = 0;
      this.comboDist = 0;
    }
  }

  this.prevClutch = input.clutch;
};

window.PG2.BikePhysics.prototype.triggerCrash = function (reason, detail) {
  this.crashed = true;
  this.crashReason = reason;
  this.crashDetail = detail;
  this.lostComboPoints = Math.round(this.comboPoints * this.comboMult);
  this.comboActive = false;
  this.comboPoints = 0;
  this.comboMult = 1.0;
  this.isScraping = false;
  this.isLimiter = false;
};
