# llm-complete.bash
# Bash integration for llm-complete

# Suggest: natural language to command
_llm_complete_suggest() {
    local input="$READLINE_LINE"

    if [[ -z "$input" ]]; then
        echo ""
        echo -e "\033[33mllm-complete: Type a description, then press Ctrl+G\033[0m"
        return
    fi

    echo ""
    echo -e "\033[34mGenerating command...\033[0m"

    local result
    result=$(curl -s "http://127.0.0.1:7391/suggest" \
        -H "Content-Type: application/json" \
        -d "{\"input\": \"$input\"}" 2>/dev/null)

    if [[ -z "$result" ]] && command -v claude &>/dev/null; then
        local prompt="Convert to shell command (output only the command): $input"
        result=$(echo "$prompt" | claude -p 2>/dev/null | sed 's/```[a-z]*//g' | sed 's/```//g' | xargs)
    fi

    if [[ -n "$result" ]]; then
        READLINE_LINE="$result"
        READLINE_POINT=${#READLINE_LINE}
    else
        echo -e "\033[31mError: Failed to generate command\033[0m"
    fi
}

# Explain: explain what command does
_llm_complete_explain() {
    local cmd="$READLINE_LINE"

    if [[ -z "$cmd" ]]; then
        echo ""
        echo -e "\033[33mllm-complete: Enter a command first, then press Ctrl+X\033[0m"
        return
    fi

    echo ""
    echo -e "\033[34mAnalyzing command...\033[0m"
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
        echo -e "\033[32mExplanation:\033[0m"
        echo "$result"
        echo ""
    else
        echo -e "\033[31mError: Failed to explain command\033[0m"
    fi
}

# Bind keys (Ctrl+G and Ctrl+X)
bind -x '"\C-g": _llm_complete_suggest'
bind -x '"\C-x": _llm_complete_explain'

echo "llm-complete loaded: Ctrl+G (suggest), Ctrl+X (explain)"
