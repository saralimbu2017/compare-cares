# Sample data for local development. Run with: bundle exec rake db:seed
# Safe to run more than once: existing records are updated, not duplicated.
# Tests never use this file; each test creates the records it needs.

Service.ensure_defaults!

# cost: monthly fee in whole dollars (stored as cost_cents = cost * 100).
# services: how many of Service::NAMES (in order) the facility offers.
# A facility's rating is the number of services it offers.
FACILITIES = [
  { name: "Lillies Aged Care",              location: "North Melbourne", cost: 100_000, services: 5 },
  { name: "Roses Resthome",                 location: "North Melbourne", cost: 212_500, services: 6 },
  { name: "Lotus Retirement Home",          location: "North Melbourne", cost: 484_500, services: 9 },
  { name: "Nurse Maude Retirement Village", location: "North Melbourne", cost: 568_770, services: 10 },
  { name: "Palmy Aged Care",                location: "North Melbourne", cost: 105_076, services: 7 },
  { name: "We Care",                        location: "South Melbourne", cost: 423_640, services: 7 },
  { name: "Shady Oaks Resthome",            location: "South Melbourne", cost: 766_547, services: 10 },
  { name: "Cherry Blossoms Aged Care",      location: "South Melbourne", cost: 978_776, services: 10 },
  { name: "Pine Retirement Village",        location: "South Melbourne", cost: 230_870, services: 6 },
  { name: "Seaview Aged Care",              location: "South Melbourne", cost: 765_094, services: 8 }
].freeze

ActiveRecord::Base.transaction do
  FACILITIES.each do |attrs|
    services = Service.where(name: Service::NAMES.first(attrs[:services])).to_a
    facility = AgedCare.find_or_initialize_by(name: attrs[:name])
    facility.update!(
      location: attrs[:location],
      cost_cents: attrs[:cost] * 100,
      services: services,
      rating: services.size,
      status: "approved"
    )
  end
end

puts "Seeded #{Service.count} services and #{AgedCare.count} facilities."
