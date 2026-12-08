-- ==============================================================================
-- IA DE VILÃO PERSEGUIDOR COM ANTIGRAVIDADE (ROBLOX STUDIO)
-- Versão Otimizada com Debounce de Dano, SetNetworkOwner e Verificações de Erro
-- ==============================================================================

local vilao = script.Parent
local humanoideVilao = vilao:WaitForChild("Humanoid")
local rootVilao = vilao:WaitForChild("HumanoidRootPart")

-- CONFIGURAÇÕES DO VILÃO:
local DISTANCIA_VISAO = 70      -- Distância máxima em studs que ele consegue te enxergar
local DANO_TOQUE = 100          -- Dano letal ao encostar no jogador
local VELOCIDADE = 22           -- 22 é mais rápido que a velocidade padrão do jogador (16)
local COOLDOWN_ATAQUE = 1.0     -- Tempo em segundos entre cada ataque

humanoideVilao.WalkSpeed = VELOCIDADE

-- Otimização: Garante que o servidor controle a física do vilão sem lag de rede
pcall(function()
	rootVilao:SetNetworkOwner(nil)
end)

-- ==============================================================================
-- 1. FÍSICA DE ANTIGRAVIDADE DO VILÃO
-- ==============================================================================
local forcaFlutuacao = Instance.new("BodyForce")
forcaFlutuacao.Name = "ForcaFlutuacaoVilao"

local pesoTotal = 0
for _, peca in ipairs(vilao:GetDescendants()) do
	if peca:IsA("BasePart") then
		pesoTotal = pesoTotal + (peca:GetMass() * workspace.Gravity)
	end
end

-- 160 / 196.2 faz o vilão flutuar suavemente sobre obstáculos e saltar alto
forcaFlutuacao.Force = Vector3.new(0, pesoTotal * (160 / 196.2), 0)
forcaFlutuacao.Parent = rootVilao

-- ==============================================================================
-- 2. IA DE RASTREAMENTO DO JOGADOR MAIS PRÓXIMO
-- ==============================================================================
local function encontrarJogadorProximo()
	local jogadores = game.Players:GetPlayers()
	local alvoProximo = nil
	local menorDistancia = DISTANCIA_VISAO

	for _, jogador in ipairs(jogadores) do
		local personagem = jogador.Character
		if personagem and personagem:FindFirstChild("HumanoidRootPart") then
			local hum = personagem:FindFirstChildOfClass("Humanoid")
			if hum and hum.Health > 0 then
				local rootJogador = personagem.HumanoidRootPart
				local distancia = (rootVilao.Position - rootJogador.Position).Magnitude
				
				if distancia < menorDistancia then
					menorDistancia = distancia
					alvoProximo = rootJogador
				end
			end
		end
	end
	return alvoProximo
end

-- Loop de perseguição (roda a cada 0.15s para resposta rápida)
task.spawn(function()
	while humanoideVilao and humanoideVilao.Health > 0 do
		local alvo = encontrarJogadorProximo()
		if alvo then
			humanoideVilao:MoveTo(alvo.Position)
		else
			-- Se não houver jogador perto, fica de guarda na posição atual
			humanoideVilao:MoveTo(rootVilao.Position)
		end
		task.wait(0.15)
	end
end)

-- ==============================================================================
-- 3. SISTEMA DE DANO AO TOCAR COM DEBOUNCE (ANTI-LAG)
-- ==============================================================================
local podeDarDano = true

local function aoTocarObjeto(objeto)
	if not podeDarDano then return end

	local personagemJogador = objeto.Parent
	if not personagemJogador or personagemJogador == vilao then return end

	local humanoideJogador = personagemJogador:FindFirstChildOfClass("Humanoid")
	if humanoideJogador and humanoideJogador.Health > 0 then
		podeDarDano = false
		
		-- TakeDamage é o método seguro oficial da Roblox (respeita ForceField e escudos)
		humanoideJogador:TakeDamage(DANO_TOQUE)

		-- Efeito sonoro ou visual de impacto opcional pode ser acionado aqui
		task.wait(COOLDOWN_ATAQUE)
		podeDarDano = true
	end
end

-- Conecta a detecção de toque em todas as partes do corpo do vilão
for _, peca in ipairs(vilao:GetChildren()) do
	if peca:IsA("BasePart") then
		peca.Touched:Connect(aoTocarObjeto)
	end
end
