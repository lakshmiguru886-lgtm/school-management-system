import SectionPage from '../components/SectionPage';

function Teachers() {
  return (
    <SectionPage
      title="Teachers"
      description="Review teacher profiles and assigned subjects."
      columns={['Teacher', 'Employee ID', 'Subject', 'Status']}
      rows={[
        ['R. Patel', 'TCH-0081', 'Mathematics', 'Active'],
        ['A. Kumar', 'TCH-0082', 'Science', 'Active'],
        ['S. Rao', 'TCH-0083', 'English', 'Active'],
      ]}
      summary={[{ label: 'Teachers', value: '86' }, { label: 'Subjects covered', value: '14' }]}
    />
  );
}

export default Teachers;
