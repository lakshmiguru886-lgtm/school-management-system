import SectionPage from '../components/SectionPage';

function Timetable() {
  return (
    <SectionPage
      title="Timetable"
      description="Check the current class schedule and assigned teachers."
      columns={['Time', 'Class', 'Subject', 'Teacher', 'Room']}
      rows={[
        ['09:00 AM', 'Grade 8A', 'Mathematics', 'R. Patel', 'Room 204'],
        ['10:15 AM', 'Grade 7B', 'Science', 'A. Kumar', 'Lab 1'],
        ['11:30 AM', 'Grade 9A', 'English', 'S. Rao', 'Room 108'],
      ]}
    />
  );
}

export default Timetable;
