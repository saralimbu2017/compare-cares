class Service < ActiveRecord::Base
  # The fixed list of services a facility can offer. Loaded by db/seeds.rb
  # and by the test setup; facilities link to them through aged_care_services.
  NAMES = [
    "Food",
    "Room",
    "Physio Therapy",
    "Gym",
    "Housekeeping",
    "Movie Theatre",
    "Swimming Pool",
    "Outings",
    "Bowling",
    "Library and Internet"
  ].freeze

  validates :name, presence: true, uniqueness: true

  def self.ensure_defaults!
    NAMES.each { |name| find_or_create_by!(name: name) }
  end
end