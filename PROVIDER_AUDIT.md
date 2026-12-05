# Provider audit

## Findings

- The production provider endpoint reported Manus enabled with a valid masked `MANUS_API_KEY` and `lastTestOk: true`.
- Pollinations had a stored key, but its last test was false. The application and owner test route used the obsolete short model name `flux`. The implementation now defaults to `black-forest-labs/flux.1-schnell`, with an optional `POLLINATIONS_IMAGE_MODEL` override.
- Gemini, Replicate, and Hugging Face had stored keys but their last recorded provider tests were false. The API keys were not exposed or changed. They should be retested from the owner panel after deployment.
- Provider categories such as `video,audio` were stored as comma-separated strings, while the router queried for exact category equality. The router now tokenizes category values and matches individual categories.
- The public generation capability response now includes `manus`.

## External references checked

- Pollinations image generation and model identifiers: https://gen.pollinations.ai/docs
- Manus API v2 introduction: https://open.manus.ai/docs/v2/introduction
- Manus task creation reference: https://open.manus.ai/docs/v2/task.create

## Current routing

- Images: Pollinations first, then configured fallbacks.
- Video: Manus first; Replicate only as a fallback when configured.
- Audio/music: Manus first; other providers are only fallback paths.
- Text/code: configured OpenAI/Gemini/Hugging Face/Replicate paths, with local Renas knowledge available separately.
