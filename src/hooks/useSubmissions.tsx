import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { fetchAllRows } from '@/lib/fetchAllRows';
import { buildSubmissionsCsv, downloadTextFile, fetchCombinedWorkOrders } from '@/lib/workOrderExport';

export type SubmissionStatus = 'new' | 'reviewed' | 'pending' | 'archived' | 'imported';
export type SubmissionType = 'estimates' | 'work_orders' | 'surveys';

export interface EstimateSubmission {
  id: string;
  status: SubmissionStatus;
  created_at: string;
  customer: string;
  email: string;
  cost_of_job: string | null;
  boiler_types: string[] | null;
  boiler_size: string | null;
  baseboard: string | null;
  buried_tank_size: string[] | null;
  pump_and_foam: string | null;
  tank_sand: string | null;
  buried_price_additional: string | null;
  interior_tank_removed: string | null;
  interior_tank_behind_wall: string | null;
  interior_price_additional: string | null;
  exterior_275_removal: string | null;
  exterior_price_additional: string | null;
  customer_responsible_for_tank: string | null;
  tank_notes: string | null;
  steam_system: string | null;
  thermostats_included: string | null;
  existing_chimney_lined: string | null;
  chimney_lined_notes: string | null;
  vent_location: string | null;
  vent_location_notes: string | null;
  number_of_zones: string | null;
  zone_size: string | null;
  boiler_access: string | null;
  gas_needed_for: string[] | null;
  gas_in_house: string | null;
  gas_notes: string | null;
  meter_location: string | null;
  photos: string[] | null;
}

export interface WorkOrderSubmission {
  id: string;
  status: SubmissionStatus;
  created_at: string;
  customer_name: string;
  street_address: string;
  apt_number: string | null;
  phone: string;
  zip_code: string;
  email: string;
  email_to: string | null;
  error_code: string | null;
  make_model: string | null;
  serial_number: string | null;
  job_description: string;
  recommendations: string | null;
  rga_navien_tech: string | null;
  water_sampling_ph: string | null;
  parts_under_warranty: string | null;
  tech_on_job: string | null;
  hours_on_job: string | null;
  job_date: string | null;
  job_completed: string | null;
  payment_method: string | null;
  billing_status: string | null;
  total_charges: string | null;
  photos: string[] | null;
  calendar_info: string | null;
  boiler_type: string | null;
  extra_fields?: Record<string, string> | null;
}

export interface SurveySubmission {
  id: string;
  status: SubmissionStatus;
  created_at: string;
  customer_name: string;
  email: string;
  phone: string | null;
  service_date: string | null;
  technician_name: string | null;
  overall_satisfaction: string | null;
  quality_of_work: string | null;
  timeliness: string | null;
  professionalism: string | null;
  communication: string | null;
  value_for_money: string | null;
  would_recommend: string | null;
  use_again: string | null;
  estimate_overpriced: string | null;
  satisfied_with_recommendation: string | null;
  were_we_professional: string | null;
  comfortable_with_tech: string | null;
  consider_installation: string | null;
  what_did_well: string | null;
  areas_to_improve: string | null;
  additional_comments: string | null;
}

export type Submission = EstimateSubmission | WorkOrderSubmission | SurveySubmission;

export const useSubmissions = (type: SubmissionType, statusFilter: SubmissionStatus | 'all' = 'all') => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [counts, setCounts] = useState({ new: 0, reviewed: 0, pending: 0, archived: 0, imported: 0, total: 0 });
  const { toast } = useToast();

  const latestLoad = useRef(0);

  const fetchSubmissions = useCallback(async () => {
    const load = ++latestLoad.current;
    setIsLoading(true);
    setSubmissions([]);
    try {
      const table =
        type === 'estimates'
          ? 'estimate_submissions'
          : type === 'work_orders'
            ? 'work_order_submissions'
            : 'survey_submissions';
      // Reads every matching record in batches, past the 1,000-row request cap.
      const data = await fetchAllRows<Submission>(() => {
        const query = supabase.from(table as 'work_order_submissions').select('*');
        return statusFilter !== 'all'
          ? query.eq('status', statusFilter)
          : query.neq('status', 'imported');
      });
      if (load !== latestLoad.current) return;
      setSubmissions(data);
    } catch (error) {
      if (load !== latestLoad.current) return;
      console.error('Error fetching submissions:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch submissions',
        variant: 'destructive',
      });
    } finally {
      if (load === latestLoad.current) setIsLoading(false);
    }
  }, [type, statusFilter, toast]);

  const fetchCounts = useCallback(async () => {
    try {
      let newCount = 0, reviewedCount = 0, pendingCount = 0, archivedCount = 0, importedCount = 0;
      
      if (type === 'estimates') {
        const [n, r, a] = await Promise.all([
          supabase.from('estimate_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('estimate_submissions').select('id', { count: 'exact', head: true }).eq('status', 'reviewed'),
          supabase.from('estimate_submissions').select('id', { count: 'exact', head: true }).eq('status', 'archived'),
        ]);
        newCount = n.count || 0;
        reviewedCount = r.count || 0;
        archivedCount = a.count || 0;
      } else if (type === 'work_orders') {
        const [n, r, p, a, i] = await Promise.all([
          supabase.from('work_order_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('work_order_submissions').select('id', { count: 'exact', head: true }).eq('status', 'reviewed'),
          supabase.from('work_order_submissions').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
          supabase.from('work_order_submissions').select('id', { count: 'exact', head: true }).eq('status', 'archived'),
          supabase.from('work_order_submissions').select('id', { count: 'exact', head: true }).eq('status', 'imported'),
        ]);
        newCount = n.count || 0;
        reviewedCount = r.count || 0;
        pendingCount = p.count || 0;
        archivedCount = a.count || 0;
        importedCount = i.count || 0;
      } else if (type === 'surveys') {
        const [n, r, a] = await Promise.all([
          supabase.from('survey_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('survey_submissions').select('id', { count: 'exact', head: true }).eq('status', 'reviewed'),
          supabase.from('survey_submissions').select('id', { count: 'exact', head: true }).eq('status', 'archived'),
        ]);
        newCount = n.count || 0;
        reviewedCount = r.count || 0;
        archivedCount = a.count || 0;
      }

      setCounts({
        new: newCount,
        reviewed: reviewedCount,
        pending: pendingCount,
        archived: archivedCount,
        imported: importedCount,
        total: newCount + reviewedCount + pendingCount + archivedCount,
      });
    } catch (error) {
      console.error('Error fetching counts:', error);
    }
  }, [type]);

  useEffect(() => {
    fetchSubmissions();
    fetchCounts();
  }, [fetchSubmissions, fetchCounts]);

  const updateStatus = async (id: string, newStatus: SubmissionStatus) => {
    try {
      let error = null;
      
      if (type === 'estimates') {
        const result = await supabase.from('estimate_submissions').update({ status: newStatus }).eq('id', id);
        error = result.error;
      } else if (type === 'work_orders') {
        const result = await supabase.from('work_order_submissions').update({ status: newStatus }).eq('id', id);
        error = result.error;
      } else if (type === 'surveys') {
        const result = await supabase.from('survey_submissions').update({ status: newStatus }).eq('id', id);
        error = result.error;
      }

      if (error) throw error;

      toast({
        title: 'Success',
        description: `Submission marked as ${newStatus}`,
      });

      fetchSubmissions();
      fetchCounts();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const updateWorkOrder = async (id: string, data: Partial<WorkOrderSubmission>) => {
    if (Object.keys(data).length === 0) return;
    try {
      const { data: updated, error } = await supabase
        .from('work_order_submissions')
        .update(data as never)
        .eq('id', id)
        .select('id')
        .single();

      if (error) throw error;
      if (!updated) throw new Error('Work order was not updated');

      toast({ title: 'Success', description: 'Work order updated' });
      await Promise.all([fetchSubmissions(), fetchCounts()]);
    } catch (error) {
      console.error('Error updating work order:', error);
      toast({ title: 'Error', description: 'Failed to update work order', variant: 'destructive' });
      throw error;
    }
  };

  const deleteSubmission = async (id: string) => {
    try {
      let error = null;
      
      if (type === 'estimates') {
        const result = await supabase.from('estimate_submissions').delete().eq('id', id);
        error = result.error;
      } else if (type === 'work_orders') {
        const result = await supabase.from('work_order_submissions').delete().eq('id', id);
        error = result.error;
      } else if (type === 'surveys') {
        const result = await supabase.from('survey_submissions').delete().eq('id', id);
        error = result.error;
      }

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Submission deleted',
      });

      fetchSubmissions();
      fetchCounts();
    } catch (error) {
      console.error('Error deleting submission:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete submission',
        variant: 'destructive',
      });
    }
  };

  const exportToCSV = (rows?: Submission[]) => {
    const data = rows ?? submissions;
    if (data.length === 0) {
      toast({ title: 'No data', description: 'No submissions to export', variant: 'destructive' });
      return;
    }
    downloadTextFile(
      buildSubmissionsCsv(data),
      `${type}_${new Date().toISOString().split('T')[0]}.csv`,
      'text/csv;charset=utf-8;',
    );
    toast({ title: 'Export Complete', description: `Exported ${data.length} submissions to CSV` });
  };

  const [isExportingAll, setIsExportingAll] = useState(false);

  // One file with every New, Reviewed and Imported work order, each once.
  const exportAllWorkOrdersCSV = async () => {
    setIsExportingAll(true);
    try {
      const { rows, byStatus } = await fetchCombinedWorkOrders();
      if (rows.length === 0) {
        toast({ title: 'No data', description: 'No work orders to export', variant: 'destructive' });
        return;
      }
      downloadTextFile(
        buildSubmissionsCsv(rows),
        `all_work_orders_${new Date().toISOString().split('T')[0]}.csv`,
        'text/csv;charset=utf-8;',
      );
      toast({
        title: 'Export Complete',
        description: `Exported ${rows.length.toLocaleString()} work orders (${byStatus.new.toLocaleString()} new, ${byStatus.reviewed.toLocaleString()} reviewed, ${byStatus.imported.toLocaleString()} imported)`,
      });
    } catch (error) {
      console.error('Error exporting all work orders:', error);
      toast({
        title: 'Export failed',
        description:
          error instanceof Error && error.message.startsWith('Collected')
            ? error.message
            : 'Could not load every work order, so nothing was downloaded. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsExportingAll(false);
    }
  };

  const exportToICS = (rows?: Submission[]) => {
    const list = rows ?? submissions;
    if (type !== 'work_orders' || list.length === 0) {
      toast({ title: 'No data', description: 'No work orders to export', variant: 'destructive' });
      return;
    }

    const escapeICS = (text: string) =>
      text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

    const formatDate = (dateStr: string): string => {
      const d = new Date(dateStr);
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    };

    const addHours = (dateStr: string, hours: number): string => {
      const d = new Date(dateStr);
      d.setHours(d.getHours() + hours);
      return formatDate(d.toISOString());
    };

    const events = (list as WorkOrderSubmission[]).map((wo) => {
      const startDate = wo.job_date || wo.created_at;
      const dtStart = formatDate(startDate);
      const dtEnd = addHours(startDate, 2);

      const location = [wo.street_address, wo.apt_number, wo.zip_code].filter(Boolean).join(', ');

      const descParts = [
        wo.customer_name && `Customer: ${wo.customer_name}`,
        wo.phone && `Phone: ${wo.phone}`,
        wo.email && `Email: ${wo.email}`,
        wo.boiler_type && `Boiler Type: ${wo.boiler_type}`,
        wo.error_code && `Error Code: ${wo.error_code}`,
        wo.make_model && `Make/Model: ${wo.make_model}`,
        wo.serial_number && `Serial: ${wo.serial_number}`,
        wo.job_description && `Job: ${wo.job_description}`,
        wo.recommendations && `Recommendations: ${wo.recommendations}`,
        wo.calendar_info && `Calendar Info: ${wo.calendar_info}`,
        wo.tech_on_job && `Tech: ${wo.tech_on_job}`,
        wo.billing_status && `Billing: ${wo.billing_status}`,
        wo.total_charges && `Total: ${wo.total_charges}`,
      ].filter(Boolean).join('\\n');

      return [
        'BEGIN:VEVENT',
        `UID:${wo.id}@bigcityplumbing`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${escapeICS(`Work Order - ${wo.customer_name}`)}`,
        location ? `LOCATION:${escapeICS(location)}` : '',
        `DESCRIPTION:${escapeICS(descParts)}`,
        'END:VEVENT',
      ].filter(Boolean).join('\r\n');
    });

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Big City Plumbing//Work Orders//EN',
      'CALSCALE:GREGORIAN',
      ...events,
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `work_orders_${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({ title: 'Export Complete', description: `Exported ${list.length} work orders to ICS` });
  };

  return {
    submissions,
    isLoading,
    counts,
    fetchSubmissions,
    updateStatus,
    updateWorkOrder,
    deleteSubmission,
    exportToCSV,
    exportToICS,
    exportAllWorkOrdersCSV,
    isExportingAll,
  };
};

// Hook to get counts for all submission types
export const useAllSubmissionCounts = () => {
  const [counts, setCounts] = useState({
    estimates: 0,
    work_orders: 0,
    surveys: 0,
    total: 0,
  });

  useEffect(() => {
    const fetchAllCounts = async () => {
      try {
        const [estimates, workOrders, surveys] = await Promise.all([
          supabase.from('estimate_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('work_order_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
          supabase.from('survey_submissions').select('id', { count: 'exact', head: true }).eq('status', 'new'),
        ]);

        const estimateCount = estimates.count || 0;
        const workOrderCount = workOrders.count || 0;
        const surveyCount = surveys.count || 0;

        setCounts({
          estimates: estimateCount,
          work_orders: workOrderCount,
          surveys: surveyCount,
          total: estimateCount + workOrderCount + surveyCount,
        });
      } catch (error) {
        console.error('Error fetching all counts:', error);
      }
    };

    fetchAllCounts();
  }, []);

  return counts;
};
