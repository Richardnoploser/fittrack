(function (global) {
  'use strict';
  global.FitTrack = global.FitTrack || {};

  // Thư viện món ăn Việt Nam & đồ ăn tập Gym phổ biến
  global.FitTrack.FOOD_LIBRARY = [
    // Món Việt phổ biến
    { id: 'com_trang', name: 'Cơm trắng', category: 'viet', unit: '1 chén vừa (150g)', calories: 195, protein: 4.0, carbs: 42.5, fat: 0.4 },
    { id: 'pho_bo', name: 'Phở bò', category: 'viet', unit: '1 tô vừa', calories: 450, protein: 24.0, carbs: 58.0, fat: 12.0 },
    { id: 'com_tam', name: 'Cơm tấm sườn bì chả', category: 'viet', unit: '1 dĩa', calories: 680, protein: 32.0, carbs: 78.0, fat: 25.0 },
    { id: 'banh_mi_thit', name: 'Bánh mì thịt nguội', category: 'viet', unit: '1 ổ', calories: 420, protein: 18.0, carbs: 50.0, fat: 16.0 },
    { id: 'bun_bo_hue', name: 'Bún bò Huế', category: 'viet', unit: '1 tô vừa', calories: 520, protein: 26.0, carbs: 60.0, fat: 18.0 },
    { id: 'bun_cha', name: 'Bún chả Hà Nội', category: 'viet', unit: '1 phần', calories: 540, protein: 25.0, carbs: 62.0, fat: 20.0 },
    { id: 'hu_tieu', name: 'Hủ tiếu Nam Vang', category: 'viet', unit: '1 tô', calories: 430, protein: 22.0, carbs: 56.0, fat: 12.0 },
    { id: 'xoi_ga', name: 'Xôi gà xé', category: 'viet', unit: '1 hộp vừa', calories: 480, protein: 20.0, carbs: 68.0, fat: 13.0 },
    { id: 'dau_phu_luoc', name: 'Đậu phụ trắng', category: 'viet', unit: '100g', calories: 76, protein: 8.0, carbs: 1.9, fat: 4.8 },
    { id: 'rau_luoc', name: 'Rau xanh luộc (cải/muống)', category: 'viet', unit: '1 dĩa (150g)', calories: 35, protein: 2.8, carbs: 6.0, fat: 0.3 },

    // Đồ ăn tập Gym & Clean Eating
    { id: 'uc_ga_luoc', name: 'Ức gà luộc (bỏ da)', category: 'gym', unit: '100g', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6 },
    { id: 'trung_ga', name: 'Trứng gà luộc nguyên quả', category: 'gym', unit: '1 quả (~50g)', calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3 },
    { id: 'long_trang_trung', name: 'Lòng trắng trứng gà', category: 'gym', unit: '1 quả (~33g)', calories: 17, protein: 3.6, carbs: 0.2, fat: 0.1 },
    { id: 'whey_protein', name: 'Whey Protein Isolate', category: 'gym', unit: '1 muỗng (~30g)', calories: 120, protein: 25.0, carbs: 2.0, fat: 1.0 },
    { id: 'chuoi', name: 'Chuối chín', category: 'gym', unit: '1 trái vừa (~118g)', calories: 105, protein: 1.3, carbs: 27.0, fat: 0.4 },
    { id: 'yen_mach', name: 'Yến mạch cán dẹt', category: 'gym', unit: '50g khô', calories: 190, protein: 6.8, carbs: 33.0, fat: 3.5 },
    { id: 'ca_hoi', name: 'Cá hồi áp chảo', category: 'gym', unit: '100g', calories: 208, protein: 20.0, carbs: 0.0, fat: 13.0 },
    { id: 'khoai_lang', name: 'Khoai lang luộc', category: 'gym', unit: '100g', calories: 86, protein: 1.6, carbs: 20.1, fat: 0.1 },
    { id: 'thit_bo_nac', name: 'Thịt bò thăn nạc', category: 'gym', unit: '100g chín', calories: 185, protein: 27.0, carbs: 0.0, fat: 8.0 },
    { id: 'ca_ngu_dong_hop', name: 'Cá ngừ ngâm nước', category: 'gym', unit: '100g ráo nước', calories: 116, protein: 25.5, carbs: 0.0, fat: 0.8 },
    { id: 'bo_dau_phong', name: 'Bơ đậu phộng nguyên chất', category: 'gym', unit: '1 muỗng (16g)', calories: 95, protein: 4.0, carbs: 3.2, fat: 8.0 },
    { id: 'sua_chua_hy_lap', name: 'Sữa chua Hy Lạp không đường', category: 'gym', unit: '100g', calories: 59, protein: 10.0, carbs: 3.6, fat: 0.4 },
    { id: 'sua_tuoi_khong_duong', name: 'Sữa tươi không đường', category: 'gym', unit: '1 hộp (180ml)', calories: 108, protein: 5.8, carbs: 8.6, fat: 5.6 },
    { id: 'bong_cai_xanh', name: 'Bông cải xanh hấp', category: 'gym', unit: '100g', calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4 },
    { id: 'hanh_nhan', name: 'Hạnh nhân rang', category: 'gym', unit: '28g (~23 hạt)', calories: 164, protein: 6.0, carbs: 6.1, fat: 14.2 }
  ];
})(window);
