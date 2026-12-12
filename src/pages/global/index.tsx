import PageTitle from "../../components/dynamic/PageTitle";

import ActivitySection from "./Activities";
import AnalyseSection from "./Analyse";
import MouvementSection from "./Mouvements";
import EntretienSection from "./Entretien";
import RestaurationSection from "./Restauration";
import IssueSection from "./Issue";
import { useDataContext } from "../../hooks";

export default function GlobalPage() {
  const { issue_book } = useDataContext();
  return (
    <div className="flex flex-col gap-1 pb-5">

      <PageTitle />

      <div className="grid grid-cols-10 grid-rows-[auto_auto_minmax(230px,1fr)] gap-5">
        <ActivitySection className="col-span-10" />
        <AnalyseSection className="col-span-3" />
        <MouvementSection className="col-span-4" />
        <div className="col-span-3 row-span-2 flex flex-col gap-5">
          <EntretienSection className="flex-1" />
          { issue_book.list.length > 0 &&
            <IssueSection /> }
        </div>
        <RestaurationSection className="col-span-7" />
      </div>

    </div>
  );
}
