# Suburb search compares LOWER(location), e.g.
#   AgedCare.where("LOWER(location) = LOWER(?)", suburb)
# An expression index lets PostgreSQL use an index for that instead of
# scanning every row.
class AddLowerLocationIndexToAgedCares < ActiveRecord::Migration[8.1]
  def change
    add_index :aged_cares, "LOWER(location)", name: "index_aged_cares_on_lower_location"
  end
end
