import Schema from '@deepseek-ai/schemastery'
import { defineTool } from '@deepseek-ai/dsh-tools'
import { randomUUID } from 'node:crypto'
import { XiaohongshuService, publisherDescriptor, downloadImage } from './publisher.js'

export const name = 'xiaohongshuWorkspace'
export const Config = Schema.object({
  accounts: Schema.array(Schema.object({ id: Schema.string().required(), name: Schema.string().required(), handle: Schema.string().default('') })).default([]).volatile(),
  posts: Schema.array(Schema.object({ id: Schema.string().required(), deskItemId: Schema.string().default(''), accountId: Schema.string().default(''), title: Schema.string().default(''), body: Schema.string().default(''), media: Schema.string().default(''), imageUrl: Schema.string().default(''), imageAttachment: Schema.string().default(''), status: Schema.string().default('draft'), scheduledAt: Schema.string().default(''), submittedAt: Schema.string().default(''), publishedAt: Schema.string().default(''), publishError: Schema.string().default(''), updatedAt: Schema.string().default('') })).default([]).volatile(),
  douyinAccounts: Schema.array(Schema.object({ id: Schema.string().required(), name: Schema.string().required() })).default([]).volatile(),
  douyinPosts: Schema.array(Schema.object({ id: Schema.string().required(), deskItemId: Schema.string().default(''), accountId: Schema.string().default(''), kind: Schema.string().default('image'), title: Schema.string().default(''), body: Schema.string().default(''), mediaPaths: Schema.string().default(''), imageAttachment: Schema.string().default(''), status: Schema.string().default('draft'), scheduledAt: Schema.string().default(''), submittedAt: Schema.string().default(''), publishedAt: Schema.string().default(''), publishError: Schema.string().default(''), updatedAt: Schema.string().default('') })).default([]).volatile(),
})

export function apply(ctx) {
  ctx.inject(['typert', 'settings', 'profileContext'], child => {
    child.plugin(XiaohongshuService)
    child.typert.register({ package: 'dsh-xiaohongshu-publisher', face: 'host', model: {}, schemas: [], invocations: [publisherDescriptor] })
  })
  ctx.inject(['settings'], child => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
    child.inject(['tools'], tools => {
      const saveDraft = defineTool({
        name: 'save_xiaohongshu_draft',
        description: 'Save a composed Xiaohongshu note as a draft in the Xiaohongshu workspace. Generate the requested image with generate_image first and pass its returned imageUrl or JSON-serialized attachment reference. This only saves a draft; it does not publish.',
        parameters: {
          title: { type: 'string', required: true, description: 'The finished note title. Keep it within the Xiaohongshu limit: 20 Chinese characters (ASCII characters count as half).' },
          body: { type: 'string', required: true, description: 'The finished note body and relevant hashtags.' },
          imageUrl: { type: 'string', description: 'Image URL returned by generate_image, if available.' },
          imageAttachment: { type: 'string', description: 'JSON-serialized attachment reference returned by generate_image, if available.' },
          accountId: { type: 'string', description: 'Optional existing workspace account label ID. Omit if not known.' },
        },
        output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
        async execute(args) {
          const title = args.title?.trim() || ''
          const body = args.body?.trim() || ''
          if (!title || !body) throw new Error('Title and body are required.')
          const imageUrl = args.imageUrl?.trim() || ''
          if (imageUrl) {
            let parsed
            try { parsed = new URL(imageUrl) } catch { throw new Error('Image URL must be a valid HTTP or HTTPS URL.') }
            if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Image URL must be a valid HTTP or HTTPS URL.')
          }
          let imageAttachment = args.imageAttachment?.trim() || ''
          if (imageAttachment) {
            try { if (!JSON.parse(imageAttachment)?.attachmentId) throw new Error() } catch { throw new Error('Image attachment must be a JSON attachment reference with an attachmentId.') }
          }
          if (imageUrl || imageAttachment) {
            const attachments = tools.get('attachments')
            if (!attachments) throw new Error('Harness image attachment storage is unavailable; the image cannot be saved durably.')
            if (imageAttachment) await attachments.readImage(JSON.parse(imageAttachment))
            else imageAttachment = JSON.stringify(await attachments.saveImage({ ...await downloadImage(imageUrl), name: 'xiaohongshu-image' }))
          }
          const accountId = args.accountId?.trim() || ''
          const id = randomUUID()
          for (let attempt = 0; attempt < 3; attempt++) {
            const descriptor = tools.settings.describe().find(item => item.ns === 'xiaohongshu-workspace')
            if (!descriptor || !tools.settings.writable) throw new Error('The Xiaohongshu workspace configuration is unavailable or read-only.')
            const value = descriptor.value || {}
            if (accountId && !(value.accounts || []).some(account => account.id === accountId)) throw new Error('The selected account label does not exist.')
            const post = { id, accountId, title, body, media: '', imageUrl, imageAttachment, updatedAt: new Date().toISOString() }
            try {
              await tools.settings.mutate('xiaohongshu-workspace', [{ op: 'set', path: ['posts'], value: [...(value.posts || []), post] }], descriptor.revision)
              return `Draft saved in Xiaohongshu workspace. ID: ${id}. It has not been published.${imageAttachment ? ' The image is stored as a durable Harness attachment.' : ' No image was attached.'}`
            } catch (error) {
              if (error?.code !== 'SETTINGS_CONFLICT' || attempt === 2) throw error
            }
          }
        },
      })
      tools.tools.register(saveDraft)
      tools.tools.register(defineTool({
        name: 'list_xiaohongshu_accounts',
        description: 'List Xiaohongshu workspace account labels and IDs. For a publishing request, select the account explicitly named by the user; if exactly one account exists, use it; if multiple accounts are ambiguous, ask the user. A label does not itself prove an active login.',
        parameters: {},
        output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
        async execute() { return JSON.stringify((tools.settings.describe().find(item => item.ns === 'xiaohongshu-workspace')?.value?.accounts || []).map(({ id, name, handle }) => ({ id, name, handle }))) },
      }))
      tools.inject(['xiaohongshuPublisher'], child => {
        child.tools.register(defineTool({
          name: 'list_douyin_accounts', description: 'List configured Douyin account labels and IDs. An account label does not prove an active session.', parameters: {},
          output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
          async execute() { return JSON.stringify(child.settings.describe().find(item => item.ns === 'xiaohongshu-workspace')?.value?.douyinAccounts || []) },
        }))
        child.tools.register(defineTool({
          name: 'save_douyin_draft', description: 'Save a Douyin image or video post in the workspace. Media paths must be absolute local paths provided or produced for this request. For a generated image, use its exact JSON attachment reference. This does not publish.',
          parameters: {
            accountId: { type: 'string', required: true, description: 'Account ID from list_douyin_accounts.' }, kind: { type: 'string', required: true, description: 'image or video.' },
            title: { type: 'string', required: true, description: 'Douyin post title.' }, body: { type: 'string', required: true, description: 'Description and hashtags.' },
            mediaPaths: { type: 'string', description: 'Absolute local file paths, one per line.' }, imageAttachment: { type: 'string', description: 'JSON-serialized generated image attachment reference.' },
          },
          output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
          async execute(args) {
            if (!['image', 'video'].includes(args.kind) || !args.title?.trim() || !args.body?.trim()) throw new Error('请填写有效的内容类型、标题和正文。')
            if (args.imageAttachment) { if (args.kind !== 'image') throw new Error('视频草稿不能使用图片附件。'); let ref; try { ref = JSON.parse(args.imageAttachment) } catch { throw new Error('图片附件无效。') }; if (!ref?.attachmentId || !child.get('attachments')) throw new Error('图片附件不可用。'); await child.get('attachments').readImage(ref) }
            if (!args.mediaPaths?.trim() && !args.imageAttachment) throw new Error('请提供真实的图片或视频素材。')
            const id = randomUUID()
            for (let attempt = 0; attempt < 4; attempt++) {
              const snap = child.settings.describe().find(item => item.ns === 'xiaohongshu-workspace'); if (!snap || !child.settings.writable) throw new Error('工作台配置不可写。')
              if (!(snap.value?.douyinAccounts || []).some(a => a.id === args.accountId)) throw new Error('抖音账号不存在。')
              const post = { id, accountId: args.accountId, kind: args.kind, title: args.title.trim(), body: args.body.trim(), mediaPaths: args.mediaPaths || '', imageAttachment: args.imageAttachment || '', status: 'draft', updatedAt: new Date().toISOString() }
              try { await child.settings.mutate('xiaohongshu-workspace', [{ op: 'set', path: ['douyinPosts'], value: [...(snap.value?.douyinPosts || []), post] }], snap.revision); return `抖音草稿已保存，ID: ${id}。尚未发布。` }
              catch (error) { if (error?.code !== 'SETTINGS_CONFLICT' || attempt === 3) throw error }
            }
          },
        }))
        child.tools.register(defineTool({
          name: 'publish_douyin_draft', description: 'Publish or schedule the specified saved Douyin draft once, only when the user explicitly requests publication. Scheduled tasks require Harness running. Never retry an uncertain result automatically.',
          parameters: { postId: { type: 'string', required: true, description: 'Draft ID returned by save_douyin_draft.' }, scheduledAt: { type: 'string', description: 'Optional future ISO 8601 time including timezone; omit for immediate publication.' } }, timeoutMs: 600000,
          output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
          async execute(args) { return (args.scheduledAt ? await child.xiaohongshuPublisher.scheduleDouyin(args.postId, args.scheduledAt) : await child.xiaohongshuPublisher.publishDouyin(args.postId)).message },
        }))
        child.tools.register(defineTool({
          name: 'xiaohongshu_mcp_capabilities',
          description: 'Discover all tools and input schemas provided by the integrated xiaohongshu-mcp for the specified account. Use list_xiaohongshu_accounts to find its ID.',
          parameters: { accountId: { type: 'string', required: true, description: 'Existing account ID.' } },
          timeoutMs: 300000,
          output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
          async execute(args) { return JSON.stringify(await child.xiaohongshuPublisher.capabilities(args.accountId)) },
        }))
        child.tools.register(defineTool({
          name: 'xiaohongshu_mcp_call',
          description: 'Call an integrated xiaohongshu-mcp tool using its discovered name and JSON arguments for a selected account. Publishing, commenting, replies, likes, favorites and deleting login data change the user account: perform them only when the user requests the specific action. Use the workspace for QR login.',
          parameters: {
            accountId: { type: 'string', required: true, description: 'Existing account ID.' },
            toolName: { type: 'string', required: true, description: 'Exact tool name returned by xiaohongshu_mcp_capabilities.' },
            argumentsJson: { type: 'string', required: true, description: 'A JSON object matching the selected tool input schema.' },
          },
          timeoutMs: 300000,
          output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
          async execute(args) {
            let input
            try { input = JSON.parse(args.argumentsJson) } catch { throw new Error('工具参数必须是有效的 JSON 对象。') }
            return JSON.stringify(await child.xiaohongshuPublisher.invoke(args.accountId, args.toolName, input))
          },
        }))
        child.tools.register(defineTool({
          name: 'publish_xiaohongshu_draft',
          description: 'Publish a saved Xiaohongshu draft now, or schedule it for a future time. Call only when the user explicitly asks to publish or schedule this specific note. The draft must have a selected account and image. Scheduled tasks run while Harness is running.',
          parameters: {
            postId: { type: 'string', required: true, description: 'Draft ID returned by save_xiaohongshu_draft.' },
            scheduledAt: { type: 'string', description: 'Optional future ISO 8601 date and time including timezone; omit for immediate publication.' },
          },
          timeoutMs: 300000,
          output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
          async execute(args) {
            const result = args.scheduledAt ? await child.xiaohongshuPublisher.schedule(args.postId, args.scheduledAt) : await child.xiaohongshuPublisher.publish(args.postId)
            return result.message
          },
        }))
      })
      tools.inject(['systemPrompt'], prompt => {
        prompt.systemPrompt.section({ name: 'douyin:draft-workflow', order: 3110, text: () => 'For Douyin post requests, call list_douyin_accounts and use the named account or the sole account; ask when ambiguous. For image posts use generate_image when requested and pass the exact image attachment reference into save_douyin_draft. For video use the exact user-provided or generated local video file path; never invent a media path. Save with save_douyin_draft; only call publish_douyin_draft when the user explicitly requests publication, passing scheduledAt with timezone when scheduling. Scheduled tasks require Harness running. An unknown result only means the publish operation was attempted, not that a request was accepted or a post was published. A blocked retry does not prove success. Never create a duplicate draft to retry an uncertain result; ask the user to check the creator center and resolve the original task. Douyin login is in the workspace.' })
        prompt.systemPrompt.section({
          name: 'xiaohongshu:draft-workflow', order: 3100,
          text: ({ scope }) => prompt.tools.get('save_xiaohongshu_draft', scope) === saveDraft
            ? 'For a request to create a Xiaohongshu note or posting task, compose a suitable title and body; keep the title within 20 Chinese characters (ASCII characters count as half). Unless the user asks for a text-only draft, call generate_image before saving; pass its real imageUrl or the exact JSON image attachment reference from the tool result to save_xiaohongshu_draft. For a request to publish or schedule, call list_xiaohongshu_accounts before saving: use the explicitly named account, or use the sole account if only one exists. If multiple accounts are ambiguous, ask which account to use; never guess. If no account is available, tell the user to add and log in to one. Only when the user explicitly requests publication or scheduling of this note, call publish_xiaohongshu_draft with the saved draft ID and the requested future time including timezone if applicable. A request to publish is not merely a request to prepare a draft. For search, recommendations, details, user profiles, videos, notifications, comments, replies, likes and favorites, discover the integrated upstream tools via xiaohongshu_mcp_capabilities and invoke them with xiaohongshu_mcp_call. Never send comments, replies, reactions, posts or delete sessions unless the user specifically requests that action. Do not automatically retry a timed-out or uncertain publishing or interaction request because it may already have taken effect. Never claim publication was confirmed when the tool only reports submission. If image generation fails, report the failure rather than inventing an image.' : '',
        })
      })
    })
  })
}
