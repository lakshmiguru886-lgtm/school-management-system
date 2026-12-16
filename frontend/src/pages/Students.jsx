import SectionPage from '../components/SectionPage';

function Students() {
  return (
    <SectionPage
      title="Students"
      description="Browse student enrollment and class information."
      columns={['Student', 'Student ID', 'Class', 'Status']}
      rows={[
        ['Aarav Sharma', 'STU-1024', 'Grade 8A', 'Active'],
        ['Diya Nair', 'STU-1025', 'Grade 7B', 'Active'],
        ['Kabir Mehta', 'STU-1026', 'Grade 9A', 'Active'],
      ]}
      summary={[{ label: 'Enrolled students', value: '1,248' }, { label: 'New this term', value: '38' }]}
    />
  );
}

export default Students;
