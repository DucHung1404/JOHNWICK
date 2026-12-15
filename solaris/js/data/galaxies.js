/**
 * Galaxy data for Cosmic Map (3D Coordinates).
 */
(function () {
  const S = window.SOLARIS;
  const NASA_GALAXY = { id: 'nasa-galaxy', label: 'NASA — Galaxies', url: 'https://science.nasa.gov/universe/galaxies/' };

  S.data.galaxies = [
    {
      id: 'milky-way', name: 'Milky Way', nameVi: 'Ngân Hà', type: 'Barred Spiral', 
      distance: '0 (Home)', discovery: 'Prehistoric', size: 15, color: '#4DD0E1',
      x: 0, y: 0, z: 0, // Đặt Ngân Hà làm tâm
      desc: 'Thiên hà quê hương của chúng ta. Nó chứa Hệ Mặt Trời và 100-400 tỷ ngôi sao.',
      imageUrl: 'images/galaxy/Milky_way.png'
    },
    {
      id: 'andromeda', name: 'Andromeda (M31)', nameVi: 'Tiên Nữ', type: 'Spiral', 
      distance: '2.5 million ly', discovery: '964 AD', size: 18, color: '#F0B429',
      x: -350, y: 150, z: -300, 
      desc: 'Thiên hà lớn gần nhất với Ngân Hà và là thiên hà lớn nhất trong Nhóm Địa Phương.',
      imageUrl: 'images/galaxy/Andromeda_galaxy.png'
    },
    {
      id: 'triangulum', name: 'Triangulum (M33)', nameVi: 'Tam Giác', type: 'Spiral', 
      distance: '3 million ly', discovery: '1654', size: 10, color: '#7C6DB8',
      x: -500, y: -50, z: -100, 
      desc: 'Thiên hà lớn thứ ba trong Nhóm Địa Phương, nổi tiếng với tốc độ hình thành sao mạnh mẽ.',
      imageUrl: 'images/galaxy/Triangulum.png'
    },
    {
      id: 'lmc', name: 'Large Magellanic Cloud', nameVi: 'Đám Mây Magellan Lớn', type: 'Irregular Dwarf', 
      distance: '160,000 ly', discovery: 'Prehistoric', size: 8, color: '#E85D2A',
      x: 250, y: -80, z: 250, 
      desc: 'Thiên hà vệ tinh của Ngân Hà, nơi chứa Tinh vân Tarantula.',
      imageUrl: 'images/galaxy/Large_Magellanic_Cloud.png'
    },
    {
      id: 'smc', name: 'Small Magellanic Cloud', nameVi: 'Đám Mây Magellan Nhỏ', type: 'Irregular Dwarf', 
      distance: '200,000 ly', discovery: 'Prehistoric', size: 6, color: '#9BA5B8',
      x: 380, y: -120, z: 380, 
      desc: 'Một thiên hà lùn gần Ngân Hà, đang tương tác với Đám Mây Magellan Lớn.',
      imageUrl: 'images/galaxy/Small_Magellanic_Cloud.png'
    },
    {
      id: 'virgo-cluster', name: 'Virgo Cluster', nameVi: 'Cụm Xử Nữ', type: 'Galaxy Cluster', 
      distance: '54 million ly', discovery: '1781', size: 25, color: '#FF4D4D',
      x: 600, y: -200, z: -600, 
      desc: 'Cụm thiên hà lớn gần nhất, chứa hơn 1.300 thiên hà.',
      imageUrl: 'images/galaxy/Virgo_Supercluster_Model.webp'
    },
    {
      id: 'sagittarius-dwarf', name: 'Sagittarius Dwarf', nameVi: 'Thiên hà Lùn Nhân Mã', type: 'Elliptical Dwarf', 
      distance: '70,000 ly', discovery: '1994', size: 5, color: '#C1440E',
      x: 150, y: 120, z: 100, // Dời ra xa Ngân Hà
      desc: 'Thiên hà gần nhất được biết đến với Ngân Hà, hiện đang bị thiên hà của chúng ta xé toạc.',
      imageUrl: 'images/galaxy/Sagittarius_Dwarf_Galaxy_Model.webp'
    }
  ];
})();