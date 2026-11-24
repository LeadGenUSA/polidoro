import { useState } from 'react';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import type { WorkOrderSubmission } from '@/hooks/useSubmissions';
import { getPrintablePhotos, printWorkOrder } from './workOrderPrint';
import { toast } from 'sonner';

interface Props {
  submission: WorkOrderSubmission;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WorkOrderPrintDialog({ submission, open, onOpenChange }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const photos = getPrintablePhotos(submission.photos);
  const handleOpenChange = (next: boolean) => {
    setSelected([]);
    onOpenChange(next);
  };
  const print = (urls: string[]) => {
    if (!printWorkOrder(submission, urls)) {
      toast.error('Please allow pop-ups for this site to print work orders.');
      return;
    }
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl w-[calc(100%-2rem)] max-h-[90dvh] overflow-y-auto bg-card text-card-foreground">
        <DialogHeader>
          <DialogTitle>Print Work Order</DialogTitle>
          <DialogDescription>{submission.customer_name || 'Work Order'}{submission.street_address ? ` — ${submission.street_address}` : ''}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setSelected(photos)}>Select All</Button>
          <Button variant="ghost" size="sm" onClick={() => setSelected([])}>Clear All</Button>
          <span className="ml-auto text-sm text-muted-foreground">{selected.length} of {photos.length} selected</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((url, index) => (
            <label key={url} className="cursor-pointer space-y-2 min-w-0">
              <img src={url} alt={`Work order uploaded photo ${index + 1}`} className="aspect-square w-full object-contain rounded border bg-muted" />
              <span className="flex items-center gap-2 text-sm">
                <Checkbox aria-label={`Include photo ${index + 1}`} checked={selected.includes(url)} onCheckedChange={(checked) =>
                  setSelected((current) => checked === true ? [...current, url] : current.filter((item) => item !== url))} />
                Photo {index + 1}
              </span>
            </label>
          ))}
        </div>
        <DialogFooter className="gap-2 sm:space-x-0">
          <Button variant="outline" onClick={() => print([])}>Print Without Photos</Button>
          <Button disabled={selected.length === 0} onClick={() => print(selected)}>
            <Printer className="w-4 h-4 mr-2" />Print Work Order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}