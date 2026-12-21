# The new design shows a street address under each facility name.
# Nullable because existing facilities only have a suburb (location).
class AddStreetAddressToAgedCares < ActiveRecord::Migration[8.1]
  def change
    add_column :aged_cares, :street_address, :string, limit: 200
  end
end
