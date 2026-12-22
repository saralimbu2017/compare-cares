# The one place that decides what a facility looks like in the JSON API.
module FacilitySerializer
  module_function

  def call(facility)
    {
      id: facility.id,
      name: facility.name,
      suburb: facility.location,
      street_address: facility.street_address,
      image_url: facility.image,
      rating: facility.rating,
      cost_cents: facility.cost_cents,
      currency: facility.currency,
      services: facility.services.sort_by(&:id).map(&:name)
    }
  end
end
