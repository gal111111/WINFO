# WINFO 官网下一阶段

咨询回执已上线，下一阶段按客户提交咨询时遇到的障碍排序。

| 顺序 | 功能 | 验收条件 |
| --- | --- | --- |
| 1 | 服务意向预填 | 成立公司、年度合规、BUD、跨境业务和科学园服务页进入咨询表时，自动选择相应服务。客户可修改选项，刷新和切换语言保留选择，WhatsApp 预填同步更新。 |
| 2 | 统一联系资料验证 | 普通咨询、BUD 初评和注册向导使用相同的电话和电邮规则。超出长度时在发送前提示，并复测失败重试和旧草稿。 |
| 3 | 核实顾问实际收件 | 通过受控测试，核对三个入口的顾问收件与表单回执编号。记录每次提交是否送达、由谁接手。 |

例如，BUD 服务页的表单入口是 `/contact/?service=bud#contact-enquiry`。未知或重复的服务参数按「暂时未确定」处理。

## 咨询回执的状态

正式站沿用 GitHub Pages 和 Formspree。WINFO 生成一个随机编号，并通过既有表单发给服务商。界面在收到成功响应后显示回执。该响应代表表单提交获得服务商确认。顾问收件、分派及回复需要相应的后台或邮箱证据。编号适用于人工查找，重复尝试沿用同一编号以便识别。

Formspree 可以把 `subject` 作为通知主题。自定义邮件模板可能覆盖主题，因此编号也作为独立字段发送。[Formspree 通知主题](https://help.formspree.io/articles/building-your-form/email-subject-line/) · [Formspree 邮件模板](https://help.formspree.io/articles/advanced-features/setting-custom-email-templates/)

## 发布验收

部署前运行单元测试和正式构建，再通过浏览器检查本次调整的页面和提交路径。GitHub Pages 发布后，通过正式域名核对服务入口、WhatsApp 预填和静态资源版本。若预填错位、页面打不开或正常提交失败，回退到上一版本。
