import SectionPage from '../components/SectionPage';

function Schools() {
  return (
    <SectionPage
      title="Schools"
      description="View and manage schools in your organization."
      columns={['School', 'Location', 'Students', 'Status']}
      rows={[
        ['Riverside Public School', 'Chennai', '684', 'Active'],
        ['Greenfield Academy', 'Bengaluru', '564', 'Active'],
      ]}
      summary={[{ label: 'Total schools', value: '2' }, { label: 'Total enrollment', value: '1,248' }]}
    />
  );
}

export default Schools;
