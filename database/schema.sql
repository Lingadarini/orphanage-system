DROP TABLE IF EXISTS donations;
DROP TABLE IF EXISTS orphanages;
DROP TABLE IF EXISTS districts;
DROP TABLE IF EXISTS admins;

CREATE TABLE districts (
  id        INT PRIMARY KEY AUTO_INCREMENT,
  name      VARCHAR(100) NOT NULL UNIQUE,
  slug      VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO districts (name, slug) VALUES
  ('Ariyalur','ariyalur'),
  ('Chengalpattu','chengalpattu'),
  ('Chennai','chennai'),
  ('Coimbatore','coimbatore'),
  ('Cuddalore','cuddalore'),
  ('Dharmapuri','dharmapuri'),
  ('Dindigul','dindigul'),
  ('Erode','erode'),
  ('Kallakurichi','kallakurichi'),
  ('Kancheepuram','kancheepuram'),
  ('Kanyakumari','kanyakumari'),
  ('Karur','karur'),
  ('Krishnagiri','krishnagiri'),
  ('Madurai','madurai'),
  ('Mayiladuthurai','mayiladuthurai'),
  ('Nagapattinam','nagapattinam'),
  ('Namakkal','namakkal'),
  ('Nilgiris','nilgiris'),
  ('Perambalur','perambalur'),
  ('Pudukkottai','pudukkottai'),
  ('Ramanathapuram','ramanathapuram'),
  ('Ranipet','ranipet'),
  ('Salem','salem'),
  ('Sivaganga','sivaganga'),
  ('Tenkasi','tenkasi'),
  ('Thanjavur','thanjavur'),
  ('Theni','theni'),
  ('Thoothukudi','thoothukudi'),
  ('Tiruchirappalli','tiruchirappalli'),
  ('Tirunelveli','tirunelveli'),
  ('Tirupathur','tirupathur'),
  ('Tiruppur','tiruppur'),
  ('Tiruvallur','tiruvallur'),
  ('Tiruvannamalai','tiruvannamalai'),
  ('Tiruvarur','tiruvarur'),
  ('Vellore','vellore'),
  ('Viluppuram','viluppuram'),
  ('Virudhunagar','virudhunagar');

CREATE TABLE orphanages (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  district_id  INT NOT NULL,
  name         VARCHAR(200) NOT NULL,
  address      TEXT NOT NULL,
  phone        VARCHAR(20),
  email        VARCHAR(100),
  capacity     INT DEFAULT 0,
  current_kids INT DEFAULT 0,
  image_url    VARCHAR(300),
  about        TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (district_id) REFERENCES districts(id)
);

INSERT INTO orphanages (district_id, name, address, phone, email, capacity, current_kids, about) VALUES
  (3,'Little Flowers Home','12, Anna Nagar East, Chennai - 600102','044-26254310','littleflowers@gmail.com',80,62,'Providing shelter, education and care for orphaned children since 1985.'),
  (3,'Rainbow Children Home','45, Tambaram West, Chennai - 600045','044-22478900','rainbowchennai@gmail.com',60,48,'A loving home focused on holistic child development.'),
  (3,'Grace Home for Children','78, Velachery Main Rd, Chennai - 600042','044-22591234','gracehome@gmail.com',100,87,'Government-aided home for underprivileged children.'),
  (4,'Sneha Orphanage','23, RS Puram, Coimbatore - 641002','0422-2541234','sneha@gmail.com',70,55,'Dedicated to nurturing children in a family environment.'),
  (4,'Bright Future Home','56, Gandhipuram, Coimbatore - 641012','0422-2381122','brightfuture@gmail.com',50,40,'Focus on education and vocational training for orphans.'),
  (14,'Arul Orphanage','10, KK Nagar, Madurai - 625020','0452-2334455','arulmdu@gmail.com',90,72,'Serving underprivileged children in Madurai region.'),
  (14,'Jeeva Home','34, Tallakulam, Madurai - 625002','0452-2678900','jeevahome@gmail.com',55,45,'Providing holistic care since 2001.'),
  (23,'Hope Children Home','67, Shevapet, Salem - 636002','0427-2231122','hopesalem@gmail.com',65,50,'Empowering orphaned children through education.'),
  (29,'Star Kids Home','89, Thillai Nagar, Trichy - 620018','0431-2711234','starkids@gmail.com',75,60,'Building brighter futures for deserving children.'),
  (36,'Mercy Home Vellore','15, Officers Line, Vellore - 632001','0416-2221234','mercyvellore@gmail.com',60,47,'A safe haven for orphaned children in Vellore.'),
  (26,'Vasantham Orphanage','22, Medical College Rd, Thanjavur - 613004','04362-232100','vasantham@gmail.com',80,63,'Committed to child welfare since 1992.');

CREATE TABLE donations (
  id              INT PRIMARY KEY AUTO_INCREMENT,
  orphanage_id    INT NOT NULL,
  orphanage_name  VARCHAR(200),
  district_name   VARCHAR(100),
  donor_name      VARCHAR(150) NOT NULL,
  donor_email     VARCHAR(150) NOT NULL,
  donor_phone     VARCHAR(20)  NOT NULL,
  donor_address   TEXT,
  category        ENUM('food','medical','education','clothes') NOT NULL,
  donation_type   VARCHAR(150) NOT NULL,
  quantity        VARCHAR(100),
  message         TEXT,
  delivery_method ENUM('courier','self_delivery','pickup') DEFAULT 'courier',
  status          ENUM('pending','confirmed','in_transit','delivered') DEFAULT 'pending',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (orphanage_id) REFERENCES orphanages(id)
);

CREATE TABLE admins (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  username   VARCHAR(100) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admins (username, password) VALUES
  ('admin','$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lHHG');

CREATE INDEX idx_orphanages_district ON orphanages(district_id);
CREATE INDEX idx_donations_orphanage ON donations(orphanage_id);
CREATE INDEX idx_donations_status    ON donations(status);
CREATE INDEX idx_donations_category  ON donations(category);
CREATE INDEX idx_donations_created   ON donations(created_at);