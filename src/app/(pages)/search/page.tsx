import { Suspense } from "react";
import LoadingScreen from "@/app/_components/LoadingScreen/LoadingScreen";
import SearchResults from "./search-results";

export default function SearchPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <SearchResults />
    </Suspense>
  );
}
