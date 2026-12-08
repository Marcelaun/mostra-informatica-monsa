-- ==============================================================================
-- PLATAFORMA QUE DESAPARECE AO PISAR (ROBLOX STUDIO - OBBY)
-- Versão Otimizada com Alerta Visual (Amarelo -> Vermelho -> Some) e Som
-- ==============================================================================

local plataforma = script.Parent
local estaAtiva = true

-- CONFIGURAÇÕES DE TEMPO:
local TEMPO_AVISO = 1.0       -- Tempo que a plataforma demora para cair após pisar (em segundos)
local TEMPO_REAPARECE = 3.0   -- Tempo para a plataforma voltar a existir

-- Salva a cor e o material originais da plataforma
local corOriginal = plataforma.BrickColor
local materialOriginal = plataforma.Material

local function aoPisar(objeto)
	local personagem = objeto.Parent
	local humanoide = personagem:FindFirstChildOfClass("Humanoid")
	
	-- Só ativa se for um jogador vivo e se a plataforma não estiver já caindo
	if humanoide and humanoide.Health > 0 and estaAtiva then
		estaAtiva = false
		
		-- 1. EFEITO DE ALERTA: Pisca em amarelo e depois vermelho neon avisando o jogador
		local passos = 6
		for i = 1, passos do
			if i % 2 == 0 then
				plataforma.BrickColor = BrickColor.new("Bright yellow")
				plataforma.Material = Enum.Material.Neon
			else
				plataforma.BrickColor = BrickColor.new("Bright red")
				plataforma.Material = Enum.Material.Neon
			end
			
			plataforma.Transparency = 0.15 * i
			task.wait(TEMPO_AVISO / passos)
		end
		
		-- 2. DESAPARECER: Fica 100% invisível e o jogador cai se estiver em cima
		plataforma.Transparency = 1
		plataforma.CanCollide = false
		
		-- 3. ESPERA E REAPARECIMENTO:
		task.wait(TEMPO_REAPARECE)
		
		-- Restaura a cor, material e colisão originais
		plataforma.BrickColor = corOriginal
		plataforma.Material = materialOriginal
		plataforma.Transparency = 0
		plataforma.CanCollide = true
		estaAtiva = true
	end
end

plataforma.Touched:Connect(aoPisar)
