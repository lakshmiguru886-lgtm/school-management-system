import SectionPage from '../components/SectionPage';

function Attendance() {
  return (
    <SectionPage
      title="Attendance"
      description="Monitor daily attendance across classes."
      columns={['Class', 'Present', 'Absent', 'Attendance']}
      rows={[
        ['Grade 8A', '34', '2', '94.4%'],
        ['Grade 7B', '31', '1', '96.9%'],
        ['Grade 9A', '29', '3', '90.6%'],
      ]}
      summary={[{ label: 'Present today', value: '1,183' }, { label: 'School attendance', value: '94.8%' }]}
    />
  );
}

export default Attendance;
