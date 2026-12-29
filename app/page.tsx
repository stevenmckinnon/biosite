import { AllLinks } from "@/components/all-links";
import { BlockStage } from "@/components/block-stage";
import { Stop } from "@/components/stop";
import { stops } from "@/lib/stops";

const HomePage = () => (
  <>
    <AllLinks />
    <BlockStage />
    <main>
      {stops.map((stop, i) => (
        <Stop
          key={stop.id}
          stop={stop}
          isFirst={i === 0}
          isLast={i === stops.length - 1}
        />
      ))}
    </main>
  </>
);

export default HomePage;
