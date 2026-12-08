
-- ==============================================================================
-- SISTEMA DE CHECKPOINTS E SALVAMENTO DE OBBY (ROBLOX STUDIO)
-- Versão com Opção de DESATIVAR os Checkpoints (Modo Hardcore / Sem Checkpoints)
-- ==============================================================================

-- ==============================================================================
-- CONFIGURAÇÃO PRINCIPAL:
-- Deixe 'false' para DESATIVAR os checkpoints (se o jogador morrer, volta para a Fase 1!)
-- Mude para 'true' se quiser reativar os checkpoints salvos.
-- ==============================================================================
local CHECKPOINTS_ATIVADOS = false -- 🚫 DESATIVADO CONFORME SOLICITADO!

local DataStoreService = game:GetService("DataStoreService")
-- Nome do banco de dados na nuvem da Roblox (usado se checkpoints estiverem ativados)
local ObbyDataStore = DataStoreService:GetDataStore("ProgressoDoObby_v1")

local Players = game:GetService("Players")
local checkpointsPasta = workspace:FindFirstChild("Checkpoints")

-- Função para teleportar o personagem com segurança para o checkpoint ou spawn inicial
local function teleportarParaCheckpoint(character, numeroFase)
	if not CHECKPOINTS_ATIVADOS then
		-- Quando desativado, o jogador sempre renasce na Fase 1 (Spawn Inicial)
		numeroFase = 1
	end

	if checkpointsPasta then
		local checkpoint = checkpointsPasta:FindFirstChild(tostring(numeroFase))
		if checkpoint and character then
			local rootPart = character:WaitForChild("HumanoidRootPart", 5)
			if rootPart then
				-- PivotTo é o método moderno e mais confiável da Roblox para mover personagens
				character:PivotTo(checkpoint.CFrame + Vector3.new(0, 3.5, 0))
			end
		end
	end
end

-- Função para salvar com segurança os dados de um jogador
local function salvarDadosJogador(player)
	if not CHECKPOINTS_ATIVADOS then
		-- Não salva progresso se os checkpoints estiverem desativados
		return
	end

	local leaderstats = player:FindFirstChild("leaderstats")
	if leaderstats then
		local fase = leaderstats:FindFirstChild("Fase")
		if fase then
			local playerKey = "Player_" .. player.UserId
			local sucesso, err = pcall(function()
				ObbyDataStore:SetAsync(playerKey, fase.Value)
			end)
			if sucesso then
				print("✅ Progresso do jogador " .. player.Name .. " salvo: Fase " .. fase.Value)
			else
				warn("⚠️ Erro ao salvar dados de " .. player.Name .. ": " .. tostring(err))
			end
		end
	end
end

-- ==============================================================================
-- 1. ENTRADA DO JOGADOR
-- ==============================================================================
Players.PlayerAdded:Connect(function(player)
	-- Cria a pasta de leaderstats (Placar de Líderes no canto superior direito)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player

	-- Valor da Fase
	local fase = Instance.new("IntValue")
	fase.Name = "Fase"
	fase.Value = 1 -- Fase padrão inicial
	fase.Parent = leaderstats

	-- Modo de Jogo (Informa aos jogadores se está com ou sem checkpoints)
	local modo = Instance.new("StringValue")
	modo.Name = "Modo"
	modo.Value = CHECKPOINTS_ATIVADOS and "Normal" or "Sem Checkpoints 🚫"
	modo.Parent = leaderstats

	if CHECKPOINTS_ATIVADOS then
		-- Carregar dados salvos do DataStore apenas se checkpoints estiverem ativos
		local playerKey = "Player_" .. player.UserId
		local dadosSalvos = nil
		local sucesso, err = pcall(function()
			dadosSalvos = ObbyDataStore:GetAsync(playerKey)
		end)

		if sucesso and dadosSalvos then
			fase.Value = dadosSalvos
			print("📂 Progresso carregado para " .. player.Name .. ": Fase " .. fase.Value)
		end
	else
		print("⚠️ [SISTEMA]: Checkpoints DESATIVADOS para " .. player.Name .. "! Modo Hardcore ativo.")
	end

	-- Quando o personagem é gerado (ao entrar ou ao morrer e renascer)
	player.CharacterAdded:Connect(function(character)
		task.wait(0.1) -- Tempo mínimo para física inicializar

		if not CHECKPOINTS_ATIVADOS then
			-- Sempre reseta para a Fase 1 ao morrer!
			fase.Value = 1
		end

		teleportarParaCheckpoint(character, fase.Value)
	end)
end)

-- ==============================================================================
-- 2. SAÍDA DO JOGADOR E FECHAMENTO DO SERVIDOR
-- ==============================================================================
Players.PlayerRemoving:Connect(function(player)
	if CHECKPOINTS_ATIVADOS then
		salvarDadosJogador(player)
	end
end)

game:BindToClose(function()
	if CHECKPOINTS_ATIVADOS then
		print("💾 Servidor encerrando, salvando dados...")
		for _, player in ipairs(Players:GetPlayers()) do
			task.spawn(function()
				salvarDadosJogador(player)
			end)
		end
		task.wait(1.5)
	end
end)

-- ==============================================================================
-- 3. DETECÇÃO DE PISADA NO CHECKPOINT
-- ==============================================================================
if checkpointsPasta then
	for _, checkpoint in ipairs(checkpointsPasta:GetChildren()) do
		local numeroFase = tonumber(checkpoint.Name)
		
		if numeroFase and checkpoint:IsA("BasePart") then
			if not CHECKPOINTS_ATIVADOS then
				-- Visual diferenciado para indicar que checkpoints estão desativados
				checkpoint.BrickColor = BrickColor.new("Bright red")
				checkpoint.Material = Enum.Material.Neon
			end

			checkpoint.Touched:Connect(function(objeto)
				-- SE OS CHECKPOINTS ESTIVEREM DESATIVADOS, IGNORA O REGISTRO
				if not CHECKPOINTS_ATIVADOS then
					return
				end

				local personagem = objeto.Parent
				local jogador = Players:GetPlayerFromCharacter(personagem)
				
				if jogador then
					local leaderstats = jogador:FindFirstChild("leaderstats")
					if leaderstats then
						local faseJogador = leaderstats:FindFirstChild("Fase")
						
						-- Só avança de fase se pisar no próximo checkpoint (evita pular fases)
						if faseJogador and faseJogador.Value == (numeroFase - 1) then
							faseJogador.Value = numeroFase
							
							-- Feedback visual no bloco
							checkpoint.BrickColor = BrickColor.new("Lime green")
							checkpoint.Material = Enum.Material.Neon
						end
					end
				end
			end)
		end
	end
end
