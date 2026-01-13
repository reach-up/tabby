# _llm_complete_widget.fish
# Interactive completion widget with dropdown display

function _llm_complete_widget --description "Show completion dropdown"
    set -l input (commandline)
    set -l cursor (commandline -C)
    set -l cwd (pwd)

    if test -z "$input"
        return
    end

    # Query daemon for completions
    set -l response (curl -s --max-time 2 "http://127.0.0.1:7391" \
        -H "Content-Type: application/json" \
        -d "{
            \"type\": \"complete\",
            \"data\": {
                \"input\": \"$input\",
                \"cursorPosition\": $cursor,
                \"shell\": \"fish\",
                \"cwd\": \"$cwd\"
            }
        }" 2>/dev/null)

    if test -z "$response"
        # Daemon not running, use fish's built-in completion
        commandline -f complete
        return
    end

    # Parse completions and display
    set -l completions (echo $response | _llm_complete_parse_response)

    if test (count $completions) -eq 0
        commandline -f complete
        return
    end

    # Show completions in a nice format
    echo ""
    set_color cyan
    echo "┌─ Completions ─────────────────────────────────────────┐"
    set_color normal

    set -l idx 1
    for completion in $completions
        set -l parts (string split "\t" $completion)
        set -l icon $parts[1]
        set -l text $parts[2]
        set -l desc $parts[3]

        if test $idx -eq 1
            set_color --bold cyan
            printf "│ ▸ %s %-25s %s\n" "$icon" "$text" "$desc"
            set_color normal
        else
            printf "│   %s %-25s %s\n" "$icon" "$text" "$desc"
        end
        set idx (math $idx + 1)

        if test $idx -gt 10
            break
        end
    end

    set_color cyan
    echo "└───────────────────────────────────────────────────────┘"
    set_color gray
    echo "  Tab: select • Ctrl+C: cancel"
    set_color normal

    # For now, just insert the first completion
    if test (count $completions) -gt 0
        set -l first $completions[1]
        set -l parts (string split "\t" $first)
        set -l text $parts[2]

        # Get the current token to replace
        set -l tokens (string split " " $input)
        set -l current_token $tokens[-1]

        if test -n "$text"
            commandline -rt "$text"
        end
    end

    commandline -f repaint
end

function _llm_complete_parse_response --description "Parse JSON response to completions"
    # Simple JSON parsing for completions
    # Expected format: {"type":"completions","data":{"completions":[...]}}
    while read -l line
        # Extract completions array items
        echo $line | string match -r '"icon":"([^"]*)".*?"displayText":"([^"]*)".*?"description":"([^"]*)"' | while read -l match
            set -l icon (echo $match | string match -r '"icon":"([^"]*)"' | tail -1)
            set -l text (echo $match | string match -r '"displayText":"([^"]*)"' | tail -1)
            set -l desc (echo $match | string match -r '"description":"([^"]*)"' | tail -1)
            echo "$icon\t$text\t$desc"
        end
    end
end
