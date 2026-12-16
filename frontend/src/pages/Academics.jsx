import SectionPage from '../components/SectionPage';

function Academics() {
  return (
    <SectionPage
      title="Academics"
      description="Keep track of academic programs, classes, and subjects."
      columns={['Program', 'Classes', 'Subjects', 'Academic year']}
      rows={[
        ['Primary', 'Grades 1–5', '8', '2026–2027'],
        ['Middle school', 'Grades 6–8', '12', '2026–2027'],
        ['High school', 'Grades 9–12', '16', '2026–2027'],
      ]}
      summary={[{ label: 'Programs', value: '3' }, { label: 'Subjects', value: '36' }]}
    />
  );
}

export default Academics;
