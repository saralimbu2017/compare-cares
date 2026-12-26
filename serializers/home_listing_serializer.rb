require_relative "facility_serializer"

module HomeListingSerializer
  module_function

  def call(facility)
    FacilitySerializer.call(facility).merge(
      status: facility.status,
      submitted_at: facility.created_at.iso8601,
      contact_email: facility.user&.email
    )
  end
end
