  const handleFileUpload = async () => {
    if (!selectedFile || !selectedGender || !selectedGroupId) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار النوع والمجموعة وملف الطلاب",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    toast({
      title: "جاري المعالجة",
      description: "جاري رفع وإضافة بيانات الطلاب..."
    });

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const csvData = e.target?.result;
        if (typeof csvData !== 'string') {
          toast({
            title: "خطأ",
            description: "حدث خطأ أثناء قراءة الملف",
            variant: "destructive"
          });
          return;
        }

        // تقسيم البيانات إلى أسطر
        const rows = csvData.split('\n');
        let successCount = 0;
        let failCount = 0;
        
        // تجميع البيانات مع الاحتفاظ بأحدث إدخال لكل كود
        const studentMap = new Map<string, { code: string; name: string }>();
        
        // معالجة كل الصفوف وتجميع البيانات (تجاهل السطر الأول - العناوين)
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i].trim();
          if (!row) continue;

          const fields = row.split(',').map(field => field.trim());
          const code = fields[0];
          const name = fields[1] || '';
          
          if (!code) {
            failCount++;
            continue;
          }
          
          // إذا وجدنا نفس الكود مسبقاً، نحتفظ بالإدخال الذي يحتوي على اسم
          if (studentMap.has(code)) {
            const existingRecord = studentMap.get(code);
            if (!existingRecord?.name && name) {
              studentMap.set(code, { code, name });
            }
          } else {
            studentMap.set(code, { code, name });
          }
        }

        // إضافة الطلاب الفريدين إلى قاعدة البيانات
        let processedCount = 0;
        for (const [_, studentData] of studentMap) {
          setUploadProgress(Math.round((processedCount / studentMap.size) * 100));
          
          const { error } = await supabase.from('students').upsert({
            code: studentData.code,
            name: studentData.name,
            gender: selectedGender,
            group_id: selectedGroupId
          }, {
            onConflict: 'code'
          });

          if (error) {
            console.error('Error adding student:', error);
            failCount++;
          } else {
            successCount++;
          }
          
          processedCount++;
        }

        await fetchStudents();

        toast({
          title: "تم بنجاح",
          description: `تم إضافة ${successCount} طالب بنجاح${failCount > 0 ? ` (فشل إضافة ${failCount})` : ''}`
        });
      };

      reader.readAsText(selectedFile);
    } catch (error) {
      console.error('Error uploading students:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء معالجة الملف",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };