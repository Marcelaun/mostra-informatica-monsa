$files = @('textures.js', 'audio.js', 'entities.js', 'quests.js', 'spells.js', 'game.js')
foreach ($f in $files) {
    if (Test-Path $f) {
        $txt = Get-Content $f -Raw
        $cur = 0; $par = 0; $bra = 0
        foreach ($ch in $txt.ToCharArray()) {
            if ($ch -eq '{') { $cur++ }
            elseif ($ch -eq '}') { $cur-- }
            elseif ($ch -eq '(') { $par++ }
            elseif ($ch -eq ')') { $par-- }
            elseif ($ch -eq '[') { $bra++ }
            elseif ($ch -eq ']') { $bra-- }
        }
        Write-Host "$f => Curly: $cur, Paren: $par, Bracket: $bra"
    }
}

