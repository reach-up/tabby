# llm-complete.zsh
# Zsh integration for llm-complete

# Key bindings
LLM_COMPLETE_SUGGEST_KEY="${LLM_COMPLETE_SUGGEST_KEY:-^G}"
LLM_COMPLETE_EXPLAIN_KEY="${LLM_COMPLETE_EXPLAIN_KEY:-^X}"

# Suggest: natural language to command
_llm_complete_suggest() {
    local input="$BUFFER"

    if [[ -z "$input" ]]; then
        echo ""
        echo "\033[33mllm-complete: Type a description, then press Ctrl+G\033[0m"
        zle redisplay
        return
    fi

    echo ""
    echo "\033[34mGenerating command...\033[0m"

    # Query daemon or fallback to direct
    local result
    result=$(curl -s "http://127.0.0.1:7391/suggest" \
        -H "Content-Type: application/json" \
        -d "{\"input\": \"$input\"}" 2>/dev/null)

    if [[ -z "$result" ]] && command -v claude &>/dev/null; then
        # Fallback to direct claude
        local prompt="Convert to shell command (output only the command): $input"
        result=$(echo "$prompt" | claude -p 2>/dev/null | sed 's/```[a-z]*//g' | sed 's/```//g' | xargs)
    fi

    if [[ -n "$result" ]]; then
        BUFFER="$result"
        CURSOR=${#BUFFER}
    else
        echo "\033[31mError: Failed to generate command\033[0m"
    fi

    zle redisplay
}

# Explain: explain what command does
_llm_complete_explain() {
    local cmd="$BUFFER"

    if [[ -z "$cmd" ]]; then
        echo ""
        echo "\033[33mllm-complete: Enter a command first, then press Ctrl+X\033[0m"
        zle redisplay
        return
    fi

    echo ""
    echo "\033[34mAnalyzing command...\033[0m"
    echo ""

    local result
    result=$(curl -s "http://127.0.0.1:7391/explain" \
        -H "Content-Type: application/json" \
        -d "{\"command\": \"$cmd\"}" 2>/dev/null)

    if [[ -z "$result" ]] && command -v claude &>/dev/null; then
        local prompt="Explain this shell command concisely: $cmd"
        result=$(echo "$prompt" | claude -p 2>/dev/null)
    fi

    if [[ -n "$result" ]]; then
        echo "\033[32mExplanation:\033[0m"
        echo "$result"
        echo ""
    else
        echo "\033[31mError: Failed to explain command\033[0m"
    fi

    zle redisplay
}

# Register widgets
zle -N _llm_complete_suggest
zle -N _llm_complete_explain

# Bind keys
bindkey "$LLM_COMPLETE_SUGGEST_KEY" _llm_complete_suggest
bindkey "$LLM_COMPLETE_EXPLAIN_KEY" _llm_complete_explain

echo "llm-complete loaded: Ctrl+G (suggest), Ctrl+X (explain)"
