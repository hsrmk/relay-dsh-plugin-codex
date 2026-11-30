# Local agy provider for DeepSeek Harness

This local plugin adapts [dsh-antigravity-acp](https://github.com/dannndouglas/dsh-antigravity-acp) (commit bfd18e3c52bb0ff51c5a5edfcb25f4addbf59182, MIT license) to the installed `agy` CLI. It does not download another server or change the default model. Select the Antigravity provider in a new chat.

The model catalog comes from `agy models` and refreshes on model-list requests at most once per minute. If a refresh fails, the last successful catalog remains available. Exact model variants are selected through ACP. DSH tools use the upstream local MCP bridge and normal DSH permissions.

Google has not confirmed that third-party integration with a subscription is authorized; consult its current terms. The integration uses the existing local agy sign-in.
