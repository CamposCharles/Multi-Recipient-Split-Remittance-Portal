import { SplitConsole } from '@/components/SplitConsole';
import { project } from '@/data/project';
import { paymentPolicy } from '@/lib/agentic-payments';
import { standards } from '@/lib/standards';
import { zkPolicy } from '@/lib/zk';

export default function Page() {
  return (
    <SplitConsole
      project={project}
      paymentPolicy={paymentPolicy}
      standards={standards}
      zkPolicy={zkPolicy}
    />
  );
}
