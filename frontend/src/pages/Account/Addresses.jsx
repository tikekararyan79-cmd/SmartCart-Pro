import EmptyState from "../../components/common/EmptyState/EmptyState.jsx";

function Addresses() {
  return (
    <div>
      <h2 className="section-title">Saved Addresses</h2>
      <EmptyState
        icon="📍"
        title="No saved addresses"
        description="Address management — Phase 6"
      />
    </div>
  );
}

export default Addresses;
