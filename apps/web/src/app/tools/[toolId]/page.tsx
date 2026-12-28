import { notFound } from "next/navigation";
import { getToolById, getAvailableTools } from "@omnikit/shared";
import { ToolRunner } from "@/components/tools/tool-runner";

type ToolPageProps = {
  params: Promise<{ toolId: string }>;
};

export default async function ToolPage({ params }: ToolPageProps) {
  const { toolId } = await params;
  const tool = getToolById(toolId);

  if (!tool || tool.comingSoon || !getAvailableTools().some((t) => t.id === toolId)) {
    notFound();
  }

  return <ToolRunner toolId={toolId} />;
}
