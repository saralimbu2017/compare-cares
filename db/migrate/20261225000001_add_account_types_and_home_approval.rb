class AddAccountTypesAndHomeApproval < ActiveRecord::Migration[8.1]
  def up
    add_column :users, :account_type, :string, limit: 20, null: false, default: "general"
    add_check_constraint :users, "account_type::text IN ('general', 'home', 'admin')",
                         name: "users_account_type_known"

    add_column :aged_cares, :status, :string, limit: 20, null: false, default: "pending"
    add_check_constraint :aged_cares, "status::text IN ('pending', 'approved', 'rejected')",
                         name: "aged_cares_status_known"
    add_index :aged_cares, :status

    # Homes listed before this rule existed stay visible.
    execute "UPDATE aged_cares SET status = 'approved'"
    execute "UPDATE users SET account_type = 'home' WHERE id IN (SELECT user_id FROM aged_cares)"
  end

  def down
    remove_index :aged_cares, :status
    remove_check_constraint :aged_cares, name: "aged_cares_status_known"
    remove_column :aged_cares, :status

    remove_check_constraint :users, name: "users_account_type_known"
    remove_column :users, :account_type
  end
end
