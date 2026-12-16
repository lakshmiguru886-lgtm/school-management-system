import SectionPage from '../components/SectionPage';

function Reports() {
  return (
    <SectionPage
      title="Reports"
      description="Review key school performance and administration reports."
      columns={['Report', 'Period', 'Updated', 'Status']}
      rows={[
        ['Attendance summary', 'This week', 'Today, 9:15 AM', 'Ready'],
        ['Enrollment overview', 'Current term', 'Yesterday', 'Ready'],
        ['Academic progress', 'Term 1', 'Dec 12, 2026', 'Pending'],
      ]}
      summary={[{ label: 'Available reports', value: '12' }, { label: 'Needs review', value: '1' }]}
    />
  );
}

export default Reports;
