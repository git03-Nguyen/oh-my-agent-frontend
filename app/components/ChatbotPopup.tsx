"use client";

import { CopilotKitCSSProperties, CopilotPopup } from "@copilotkit/react-ui";
import { GetCurrentTimeTool } from "./tools/GetCurrentTimeTool";
import { GetPurchaseOrderDetailTool } from "./tools/GetPurchaseOrderDetailTool";
import { GetMailReadTool } from "./tools/GetMailReadTool";


export default function ChatbotPopup() {
  return (

    <section
      style={
        {
          "--copilot-kit-primary-color": "#6366f1",
        } as CopilotKitCSSProperties
      }
    >
      <GetCurrentTimeTool />
      <GetPurchaseOrderDetailTool />
      <GetMailReadTool />
      <CopilotPopup
        disableSystemMessage={true}
        clickOutsideToClose={false}
        defaultOpen={true}
        hitEscapeToClose={true}
        onThumbsDown={message => {
          alert(`Thumbs down received for message: ${message.id}`);
        }}
        labels={{
          title: "OMA Assistant",
          initial: "👋 Hi, there! You're chatting with OMA agent."
        }}
        suggestions={[
          {
            title: "Demo 1 tool use",
            message: "Get the latest email for me",
          },
          {
            title: "Demo N tool uses",
            message: "Get the latest email and check the details of the PO inside it"
          },
        ]}
      />
    </section>
  );
}
