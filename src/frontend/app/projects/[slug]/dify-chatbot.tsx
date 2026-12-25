import Script from "next/script";

const difyToken = "kx3z5hHVttl6HEbS";
const difyBaseUrl = "https://udify.app";

export function DifyChatbot() {
  return (
    <>
      <Script id="dify-config">{`
          window.difyChatbotConfig = {
            token: "${difyToken}",
            baseUrl: "${difyBaseUrl}",
            inputs: {},
            systemVariables: {},
            userVariables: {},
            dynamicScript: true,
            containerProps: {
              role: "button",
              tabIndex: 0,
              ariaLabel: "打开或关闭宠物店客服对话",
              onKeyDown(event) {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.currentTarget.click();
                }
              }
            }
          };
        `}</Script>
      <Script id={difyToken} src={`${difyBaseUrl}/embed.min.js`} defer />
    </>
  );
}
