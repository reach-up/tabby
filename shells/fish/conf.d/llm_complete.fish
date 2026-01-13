# llm_complete.fish
# Key bindings and initialization for llm-complete

# Default key bindings
set -q LLM_COMPLETE_SUGGEST_KEY; or set -g LLM_COMPLETE_SUGGEST_KEY \cg
set -q LLM_COMPLETE_EXPLAIN_KEY; or set -g LLM_COMPLETE_EXPLAIN_KEY \cx

# Bind keys for default mode
bind $LLM_COMPLETE_SUGGEST_KEY _llm_complete_suggest
bind $LLM_COMPLETE_EXPLAIN_KEY _llm_complete_explain

# Bind keys for vi insert mode
if bind -M insert >/dev/null 2>&1
    bind -M insert $LLM_COMPLETE_SUGGEST_KEY _llm_complete_suggest
    bind -M insert $LLM_COMPLETE_EXPLAIN_KEY _llm_complete_explain
end

# Optional: Enable real-time completions (experimental)
# Uncomment to enable dropdown completions as you type
# bind \t _llm_complete_widget

# Fisher event handlers
function _llm_complete_install --on-event llm_complete_install
    echo "llm-complete fish integration installed!"
    echo "  Ctrl+G: Generate command from natural language"
    echo "  Ctrl+X: Explain command before executing"
    echo ""
    echo "Start the daemon with: llm-complete start"
end

function _llm_complete_uninstall --on-event llm_complete_uninstall
    bind --erase $LLM_COMPLETE_SUGGEST_KEY 2>/dev/null
    bind --erase $LLM_COMPLETE_EXPLAIN_KEY 2>/dev/null
    if bind -M insert >/dev/null 2>&1
        bind -M insert --erase $LLM_COMPLETE_SUGGEST_KEY 2>/dev/null
        bind -M insert --erase $LLM_COMPLETE_EXPLAIN_KEY 2>/dev/null
    end
    set --erase LLM_COMPLETE_SUGGEST_KEY
    set --erase LLM_COMPLETE_EXPLAIN_KEY
    echo "llm-complete uninstalled"
end
