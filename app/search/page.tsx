import T from "@/components/T";
import { searchItems } from "@/lib/sermonIndex";
import SearchBox from "@/components/SearchBox";

export const metadata = { title: "찾기 · Yongin Onnuri Church Sermon" };

export default function SearchPage() {
  return (<><h2 className="pagehead"><T ko="설교 찾기" en="Search Sermons" /></h2><SearchBox items={searchItems()} /></>);
}
