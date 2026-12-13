class AgedCareService < ActiveRecord::Base
  belongs_to :aged_care
  belongs_to :service

  validates :aged_care, presence: true
  validates :service, presence: true
  validates :aged_care_id, uniqueness: { scope: :service_id }
end
