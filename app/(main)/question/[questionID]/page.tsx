import QuestionContent from "@/app/Components/Questions/questionContent";
import { Suspense } from "react";

type Props = {
    params: Promise<{ questionID: string }>;
};

export default function QuestionPage({ params }: Props) {
    return (
        <Suspense fallback={<p>Loading question...</p>}>
            <Content params={params} />
        </Suspense>
    );
}

async function Content({ params }: Props) {
    const { questionID } = await params;
    return <QuestionContent questionID={questionID} />;
}
