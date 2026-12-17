
import asyncio, os
from playwright.async_api import async_playwright
sites = {
 "linear":"https://linear.app","vercel":"https://vercel.com","stripe":"https://stripe.com","notion":"https://www.notion.com","figma":"https://www.figma.com","slack":"https://slack.com","github":"https://github.com","sentry":"https://sentry.io","retool":"https://retool.com","supabase":"https://supabase.com","neon":"https://neon.tech","planetscale":"https://planetscale.com","modal":"https://modal.com","railway":"https://railway.com","render":"https://render.com","datadog":"https://www.datadoghq.com","intercom":"https://www.intercom.com","atlassian":"https://www.atlassian.com","cursor":"https://cursor.com","anthropic":"https://www.anthropic.com","openai":"https://openai.com"
}
os.makedirs("design/mobbin-ref/web", exist_ok=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={"width":1440,"height":900}, device_scale_factor=1, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
    async def one(k,url):
      pg = await ctx.new_page()
      try:
        await pg.goto(url, wait_until="domcontentloaded", timeout=25000)
        await pg.wait_for_timeout(3500)
        await pg.screenshot(path=f"design/mobbin-ref/web/{k}.png", timeout=15000)
        print(k,"ok")
      except Exception as e:
        print(k,"ERR",str(e)[:80])
      finally:
        await pg.close()
    for k,u in sites.items():
      await one(k,u)
    await b.close()
asyncio.run(main())
