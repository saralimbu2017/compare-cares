RSpec.describe AgedCare do
  it "requires a name and a location" do
    aged_care = AgedCare.new
    expect(aged_care).not_to be_valid
    expect(aged_care.errors.attribute_names).to include(:name, :location)
  end

  it "does not allow a negative cost" do
    aged_care = AgedCare.new(name: "Test", location: "North Melbourne", cost_cents: -1)
    expect(aged_care).not_to be_valid
    expect(aged_care.errors[:cost_cents]).to be_present
  end

  it "links to services through aged_care_services" do
    food, gym = Service.where(name: %w[Food Gym]).to_a
    aged_care = AgedCare.create!(name: "Test", location: "North Melbourne", cost_cents: 0, services: [food, gym])

    expect(aged_care.reload.services).to contain_exactly(food, gym)
    expect(AgedCareService.where(aged_care: aged_care).count).to eq(2)
  end

  it "can exist without an owner, like the seeded facilities" do
    expect(AgedCare.new(name: "Seeded", location: "North Melbourne", cost_cents: 0)).to be_valid
  end
end
