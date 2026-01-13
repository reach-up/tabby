# _llm_complete_suggest.fish
# Suggest mode: Convert plain English to shell command

# Dangerous command patterns to warn about
set -g __llm_dangerous_patterns \
    "rm -rf /" \
    "rm -rf /*" \
    "mkfs" \
    "dd if=" \
    "> /dev/sd" \
    "chmod -R 777 /" \
    ":(){ :|:& };:" \
    "mv /* " \
    "wget.*\\| ?sh" \
    "curl.*\\| ?sh"

function _llm_complete_suggest --description "Convert natural language to shell command (Ctrl+G)"
    set -l input (commandline)

    if test -z "$input"
        echo ""
        set_color yellow
        echo "llm-complete: Type a description, then press Ctrl+G"
        set_color normal
        commandline -f repaint
        return
    end

    # Show loading
    echo ""
    set_color blue
    echo "Generating command..."
    set_color normal

    # Properly escape input for JSON using jq if available, otherwise basic escape
    set -l escaped_input
    if type -q jq
        set escaped_input (printf '%s' "$input" | jq -Rs '.')
    else
        # Basic JSON escaping: escape backslashes, quotes, newlines
        set escaped_input (printf '%s' "$input" | sed 's/\\/\\\\/g; s/"/\\"/g; s/\n/\\n/g')
        set escaped_input "\"$escaped_input\""
    end

    # Query daemon for suggestion
    set -l response (curl -s --max-time 30 "http://127.0.0.1:7391" \
        -H "Content-Type: application/json" \
        -d "{\"type\": \"suggest\", \"data\": {\"input\": $escaped_input}}" \
        2>/dev/null)

    if test -z "$response"
        # Fallback to direct LLM query if daemon not running
        set response (_llm_complete_query_direct "$input" suggest)
    end

    if test -n "$response"
        # Parse JSON response to get command
        set -l command
        if type -q jq
            set command (echo "$response" | jq -r '.data.command // empty' 2>/dev/null)
        else
            set command (echo $response | string match -r '"command":\s*"([^"]*)"' | tail -1)
        end

        if test -z "$command"
            set command "$response"
        end

        # Security check: warn about dangerous commands
        for pattern in $__llm_dangerous_patterns
            if string match -q "*$pattern*" "$command"
                echo ""
                set_color red --bold
                echo "⚠️  WARNING: Generated command may be dangerous!"
                set_color yellow
                echo "   Command: $command"
                echo "   Pattern matched: $pattern"
                set_color normal
                echo ""
                echo "Command NOT applied. Review carefully before using."
                commandline -f repaint
                return 1
            end
        end

        commandline -r "$command"
    else
        set_color red
        echo "Error: Failed to generate command"
        set_color normal
    end

    commandline -f repaint
end

function _llm_complete_query_direct --description "Direct LLM query fallback"
    set -l input $argv[1]
    set -l mode $argv[2]

    # Try claude first (uses stdin - secure)
    if type -q claude
        set -l prompt "You are a shell command generator. Convert this natural language description into a single shell command. Output ONLY the command itself, no explanation, no markdown, no code blocks. Just the raw command.

User request: $input"
        set -l result (printf '%s' "$prompt" | claude -p 2>/dev/null)
        # Strip markdown code blocks
        printf '%s' "$result" | string replace -ra '```[a-z]*' '' | string replace -ra '```' '' | string trim
        return
    end

    # Try gemini (pass via stdin for security)
    if type -q gemini
        set -l prompt "Convert to shell command (output only the command): $input"
        printf '%s' "$prompt" | gemini 2>/dev/null | string trim
        return
    end

    # No backend available
    echo ""
end
