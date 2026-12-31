import Link from "next/link";
import T from "@/components/T";
import PlanView from "@/components/PlanView";

export const metadata = { title: "2027 성경읽기 · Yongin Onnuri Church Sermon" };
export default function PlanPage() {
  return (
    <>
      <Link href="/bible" className="back">← <T ko="성경" en="Bible" /></Link>
      <h2 className="pagehead"><T ko="2027 성경읽기" en="2027 Bible reading" /></h2>
      <PlanView />
    </>
  );
}
