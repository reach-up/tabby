# _llm_complete.fish
# Main completion function - queries the daemon for completions

function _llm_complete --description "Get completions from llm-complete daemon"
    set -l input (commandline)
    set -l cursor (commandline -C)
    set -l cwd (pwd)

    # Check if daemon is running by trying to connect
    if not _llm_complete_daemon_running
        # Try to start daemon
        llm-complete start >/dev/null 2>&1 &
        disown
        sleep 0.5
    end

    # Query daemon via curl (WebSocket would be better but this works)
    set -l response (curl -s "http://127.0.0.1:7391/complete" \
        -H "Content-Type: application/json" \
        -d "{\"input\": \"$input\", \"cursor\": $cursor, \"cwd\": \"$cwd\", \"shell\": \"fish\"}" \
        2>/dev/null)

    if test -n "$response"
        echo $response
    end
end

function _llm_complete_daemon_running --description "Check if daemon is running"
    curl -s "http://127.0.0.1:7391/ping" >/dev/null 2>&1
    return $status
end

function _llm_complete_widget --description "Interactive completion widget"
    set -l input (commandline)

    if test -z "$input"
        return
    end

    # Get completions
    set -l completions (_llm_complete)

    if test -n "$completions"
        # For now, just show first completion
        # TODO: Implement TUI dropdown
        set -l first (echo $completions | string split '\n')[1]
        if test -n "$first"
            commandline -r "$first"
        end
    end

    commandline -f repaint
end
