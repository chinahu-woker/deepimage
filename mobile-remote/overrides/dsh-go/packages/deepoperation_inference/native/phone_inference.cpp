#include "llama.h"
#include <algorithm>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

namespace {
void quiet(ggml_log_level, const char *, void *) {}
using Model = std::unique_ptr<llama_model, decltype(&llama_model_free)>;
using Context = std::unique_ptr<llama_context, decltype(&llama_free)>;

Model load(const char * path) {
    static std::once_flag init;
    std::call_once(init, [] { llama_log_set(quiet, nullptr); llama_backend_init(); });
    auto params = llama_model_default_params();
    params.n_gpu_layers = 0;
    return Model(llama_model_load_from_file(path, params), llama_model_free);
}
}
extern "C" __attribute__((visibility("default")))
int phone_chat(const char * path, const char * const * messages, int count, char * output, int capacity) {
    try {
        auto model = load(path);
        if (!model) return -1;
        const char * tmpl = llama_model_chat_template(model.get(), nullptr);
        if (!tmpl) return -1;
        if (count == 0) return 0; // Validate an import before replacing a working model.
        std::vector<llama_chat_message> chat;
        for (int i = 0; i < count; ++i)
            chat.push_back({i % 2 ? "assistant" : "user", messages[i]});
        int length = llama_chat_apply_template(tmpl, chat.data(), count, true, nullptr, 0);
        if (length <= 0 || length > 131072) return -1;
        std::vector<char> prompt(length + 1);
        if (llama_chat_apply_template(tmpl, chat.data(), count, true, prompt.data(), prompt.size()) != length) return -1;
        auto vocab = llama_model_get_vocab(model.get());
        std::vector<llama_token> input(2048);
        int n = llama_tokenize(vocab, prompt.data(), length, input.data(), input.size(), true, true);
        if (n <= 0 || n >= 2048) return -2;
        auto params = llama_context_default_params();
        params.n_ctx = 2048;
        params.n_batch = 256;
        params.n_threads = params.n_threads_batch = 4;
        Context ctx(llama_init_from_model(model.get(), params), llama_free);
        if (!ctx) return -1;
        for (int i = 0; i < n; i += 256) {
            if (llama_decode(ctx.get(), llama_batch_get_one(input.data() + i, std::min(256, n - i)))) return -1;
        }
        std::unique_ptr<llama_sampler, decltype(&llama_sampler_free)> sampler(llama_sampler_init_greedy(), llama_sampler_free);
        if (!sampler) return -1;
        std::vector<llama_token> tokens;
        for (int i = 0; i < std::min(256, 2048 - n); ++i) {
            auto token = llama_sampler_sample(sampler.get(), ctx.get(), -1);
            if (llama_vocab_is_eog(vocab, token)) break;
            tokens.push_back(token);
            if (llama_decode(ctx.get(), llama_batch_get_one(&token, 1))) return -1;
        }
        return llama_detokenize(vocab, tokens.data(), tokens.size(), output, capacity, false, false);
    } catch (...) {
        return -1;
    }
}
