import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

export const metadata: Metadata = {
  title: '技术支持 | deepOperation',
  description: '联系 deepOperation 技术支持，获取插件和 App 的使用帮助。',
}

export default function SupportPage() {
  return (
    <main className="op-surface op-document-page">
      <article className="op-container op-document">
        <header className="op-document-header">
          <p className="op-document-label">deepOperation</p>
          <h1>技术支持</h1>
          <p>使用插件或 App 遇到问题？我们乐意帮助你。</p>
        </header>
        <div className="op-document-content">
          <section className="op-support-contact">
            <h2>联系我们</h2>
            <p>请通过邮件描述遇到的问题，并附上使用的设备、系统和 deepOperation 版本。涉及报错时，可以提供错误提示或截图，方便我们排查。</p>
            <a className="op-button op-button-primary" href="mailto:postmaster@base-ai.cn?subject=deepOperation%20%E6%8A%80%E6%9C%AF%E6%94%AF%E6%8C%81">发送邮件</a>
            <p>邮箱：<a href="mailto:postmaster@base-ai.cn">postmaster@base-ai.cn</a><br />公司：浙江基座数据科技有限公司<br />地址：浙江省杭州市余杭区未来天空中心 3 期 E 座 602</p>
            <div className="op-support-wechat">
              <Image src="/art/support-wechat.jpg" alt="deepOperation 客服微信二维码" width={888} height={1134} />
              <p>微信扫码添加客服</p>
            </div>
          </section>
          <section>
            <h2>常见问题</h2>
            <h3>如何开始使用？</h3>
            <p>从 <Link href="/downloads">下载中心</Link> 获取适合设备的版本，安装后按页面提示登录。安装和创作步骤可参考 <Link href="/guides">使用教程</Link>。</p>
            <h3>登录或使用过程中遇到问题怎么办？</h3>
            <p>请检查网络连接和账号信息后重试。如果问题仍然存在，请邮件告诉我们出现问题的步骤和提示内容。请勿发送密码或 API 密钥。</p>
            <h3>如何查看隐私政策或申请处理个人信息？</h3>
            <p>请查看 <Link href="/privacy">deepOperation 隐私政策</Link>，也可以通过上述邮箱联系我们。</p>
          </section>
        </div>
      </article>
    </main>
  )
}
