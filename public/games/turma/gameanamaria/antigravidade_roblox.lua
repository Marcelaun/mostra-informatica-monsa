-- ==============================================================================
-- SISTEMA DE ZONA DE ANTIGRAVIDADE (ROBLOX STUDIO)
-- Versão Otimizada com Correção de Tremor (TouchEnded Debounce) e Suporte R6/R15
-- ==============================================================================

local zonaAntigravidade = script.Parent

-- CONFIGURAÇÕES:
-- 196.2 é a gravidade padrão do Roblox.
-- Se FORCA_FLUTUACAO for 196.2 -> Gravidade Zero (flutua imóvel no ar)
-- Se FORCA_FLUTUACAO for 160 -> Gravidade Baixa (cai muito devagar como na Lua)
-- Se FORCA_FLUTUACAO for 220 -> Antigravidade Ascendente (flutua subindo suavemente)
local FORCA_FLUTUACAO = 180 

-- Configuração do pulo dentro da zona
local PULO_ZONA = 28 -- Pulo reduzido e controlado no ar

-- Tabela para rastrear partes tocando (evita o bug clássico do TouchEnded piscar)
local jogadoresNaZona = {}

-- Função que calcula o peso total de todas as partes do personagem
local function calcularPesoTotal(personagem)
	local peso = 0
	for _, peca in ipairs(personagem:GetDescendants()) do
		if peca:IsA("BasePart") then
			peso = peso + (peca:GetMass() * workspace.Gravity)
		end
	end
	return peso
end

-- Quando algo entra na zona
local function aoEntrarNaZona(outroObjeto)
	local personagem = outroObjeto.Parent
	if not personagem then return end
	
	local humanoide = personagem:FindFirstChildOfClass("Humanoid")
	local rootPart = personagem:FindFirstChild("HumanoidRootPart")
	
	if humanoide and rootPart and humanoide.Health > 0 then
		-- Registra a parte que tocou para evitar saída acidental
		if not jogadoresNaZona[personagem] then
			jogadoresNaZona[personagem] = { partes = {}, puloOriginal = humanoide.JumpPower, alturaPuloOriginal = humanoide.JumpHeight }
		end
		jogadoresNaZona[personagem].partes[outroObjeto] = true

		-- Se a força ainda não foi aplicada, aplica agora
		if not rootPart:FindFirstChild("ForcaAntigravidade") then
			local forcaVertical = Instance.new("BodyForce")
			forcaVertical.Name = "ForcaAntigravidade"
			
			local pesoTotal = calcularPesoTotal(personagem)
			forcaVertical.Force = Vector3.new(0, pesoTotal * (FORCA_FLUTUACAO / 196.2), 0)
			forcaVertical.Parent = rootPart
			
			-- Ajusta física do pulo (suporta tanto JumpPower quanto JumpHeight modernos)
			if humanoide.UseJumpPower then
				humanoide.JumpPower = PULO_ZONA
			else
				humanoide.JumpHeight = 4 -- Pulo em studs mais suave
			end
		end
	end
end

-- Quando algo sai da zona
local function aoSairDaZona(outroObjeto)
	local personagem = outroObjeto.Parent
	if not personagem or not jogadoresNaZona[personagem] then return end
	
	-- Remove a parte específica da lista de partes em contato
	jogadoresNaZona[personagem].partes[outroObjeto] = nil
	
	-- Pequeno delay para verificar se realmente todas as partes saíram do bloco
	task.defer(function()
		local aindaTocando = false
		for _, _ in pairs(jogadoresNaZona[personagem].partes) do
			aindaTocando = true
			break
		end
		
		-- Se nenhuma parte do corpo estiver mais tocando o bloco:
		if not aindaTocando then
			local rootPart = personagem:FindFirstChild("HumanoidRootPart")
			local humanoide = personagem:FindFirstChildOfClass("Humanoid")
			
			if rootPart then
				local forcaAtiva = rootPart:FindFirstChild("ForcaAntigravidade")
				if forcaAtiva then
					forcaAtiva:Destroy()
				end
			end
			
			if humanoide then
				-- Restaura valores originais do jogador
				if humanoide.UseJumpPower then
					humanoide.JumpPower = jogadoresNaZona[personagem].puloOriginal or 50
				else
					humanoide.JumpHeight = jogadoresNaZona[personagem].alturaPuloOriginal or 7.2
				end
			end
			
			jogadoresNaZona[personagem] = nil
		end
	end)
end

-- Conexões de eventos do bloco
zonaAntigravidade.Touched:Connect(aoEntrarNaZona)
zonaAntigravidade.TouchEnded:Connect(aoSairDaZona)
