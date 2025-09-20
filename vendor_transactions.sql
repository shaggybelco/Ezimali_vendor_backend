-- Table to log all vendor transactions (claims, airtime, withdrawals)
CREATE TABLE IF NOT EXISTS vendor_transactions (
    id SERIAL PRIMARY KEY,
    vendor_id INTEGER REFERENCES vendors(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- 'claim', 'airtime', 'withdrawal'
    amount DECIMAL(12,2) NOT NULL,
    balance_after DECIMAL(12,2) NOT NULL,
    code_id INTEGER REFERENCES code_requests(id), -- nullable, only for claims
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
);
