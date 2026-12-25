import Questionnaire from "@/components/Questionnaire";
import { pageMeta } from "@/lib/meta";
import { sitePage } from "@/lib/seo";

export const metadata = {
  ...pageMeta(sitePage("/questionnaire/")),
  // sent to clients as a link, not something to find in search
  robots: { index: false, follow: false },
};

export default function QuestionnairePage() {
  return (
    <>
      <h1 className="sr-only">Brand questionnaire</h1>
      <Questionnaire />
    </>
  );
}
