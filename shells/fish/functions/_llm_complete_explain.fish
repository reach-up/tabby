# _llm_complete_explain.fish
# Explain mode: Explain what a command does before executing

function _llm_complete_explain --description "Explain shell command (Ctrl+X)"
    set -l cmd (commandline)

    if test -z "$cmd"
        echo ""
        set_color yellow
        echo "llm-complete: Enter a command first, then press Ctrl+X to explain it"
        set_color normal
        commandline -f repaint
        return
    end

    # Show loading
    echo ""
    set_color blue
    echo "Analyzing command..."
    set_color normal
    echo ""

    # Properly escape command for JSON using jq if available
    set -l escaped_cmd
    if type -q jq
        set escaped_cmd (printf '%s' "$cmd" | jq -Rs '.')
    else
        # Basic JSON escaping
        set escaped_cmd (printf '%s' "$cmd" | sed 's/\\/\\\\/g; s/"/\\"/g; s/\n/\\n/g')
        set escaped_cmd "\"$escaped_cmd\""
    end

    # Query daemon for explanation
    set -l response (curl -s --max-time 30 "http://127.0.0.1:7391" \
        -H "Content-Type: application/json" \
        -d "{\"type\": \"explain\", \"data\": {\"command\": $escaped_cmd}}" \
        2>/dev/null)

    if test -z "$response"
        # Fallback to direct LLM query
        set response (_llm_complete_explain_direct "$cmd")
    end

    if test -n "$response"
        # Parse JSON response
        set -l explanation
        if type -q jq
            set explanation (echo "$response" | jq -r '.data.explanation // empty' 2>/dev/null)
        else
            set explanation "$response"
        end

        if test -z "$explanation"
            set explanation "$response"
        end

        set_color green
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo " Command Explanation"
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        set_color normal
        echo ""
        echo "$explanation"
        echo ""
        set_color green
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        set_color normal
    else
        set_color red
        echo "Error: Failed to explain command"
        set_color normal
    end

    commandline -f repaint
end

function _llm_complete_explain_direct --description "Direct LLM explanation fallback"
    set -l cmd $argv[1]

    # Try claude first (uses stdin - secure)
    if type -q claude
        set -l prompt "Explain what this shell command does in a clear, concise way. Include any potential risks or side effects.

Command: $cmd"
        printf '%s' "$prompt" | claude -p 2>/dev/null
        return
    end

    # Try gemini
    if type -q gemini
        set -l prompt "Explain this shell command: $cmd"
        printf '%s' "$prompt" | gemini 2>/dev/null
        return
    end

    echo ""
end
