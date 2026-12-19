# 下丘脑和其他细分结构

## 体积与物种

本页模型均为人脑。对 Allen 2020 和 Neudorfer 2020 补充标签，详情以源掩膜体素数乘仿射矩阵左上 3×3 行列式绝对值，显示每个分侧标签的参考体积。不同来源和层级不相加，镜头缩放和网格平滑不参与计算。Allen 左右侧是中线切分，不可用来研究侧化。

搜索 AHN 显示独立的小鼠对照，不会把人脑前区 AHA 作为小鼠前核高亮。两组均取双侧，使用 25 μm 各向同性体素（64,000 个/mm³）。[论文代码中的标签表](https://github.com/ZachPenn/2026_Nature/blob/256d17237e6d2786eac1a947c4828cb654c315d7/17/FosCounts/allgraylabels.csv)在 volumes 列记录 LA 41,076、AHN 49,955。对照的 [Allen CCFv3 2017 注释文件](https://download.alleninstitute.org/informatics-archive/current-release/mouse_ccf/annotation/ccf_2017/annotation_25.nrrd) 按标签 131 和 88 直接计数，分别为 53,680 和 45,466。仅比较各自标签覆盖，不将两版平均或推断发育差异。运行 `node scripts/validate-volume.mjs` 验证。

在「解剖与层级」中搜索「下丘脑」，点击结构名称即可在详情面板直接选择核团。也可以输入 ARC、SCN、PVN、SON、VMH 等缩写，用「左侧弓状核」或「right SCN」限定侧别。选中单个模型后，「单独放大」可暂时隐藏先前的多选。「定位全部」可重新显示组合。透明模式下点击重叠的模型，详情面板会列出射线经过的结构，按与相机的距离排列。

默认使用透明全脑视图。选中结构后在原位高亮，名称随模型旋转。包含多个分区时，名称指向其中一个已加载分区，完整显示范围以高亮为准。「显示全脑」可退出单独查看并保留当前目标。主动开启实体模型或解剖外观后，选择结构会切换为单独显示。

部分结构提供「在全脑中对照」。点一次显示绿色对照脑区，再点一次取消。虚线示意来源中描述的区域关系，不提供个体纤维轨迹或连接强度。动物研究会单独标明。仅作位置对照的条目不画连线。

## 图谱与使用范围

解剖页和笔记页共用补充索引。它包含 129 个模型条目，左右侧和不同来源分别计数。原有 459 个解剖模型的编号、网格及学习记录保持不变。补充图谱不参与文献自动匹配。脑区之间的关系和归属仅供学习，不表示实验结果。

- **Neudorfer 2020**　[Clemens Neudorfer, Jürgen Germann, Gavin J. B. Elias, Robert Gramer, Alexandre Boutet, Andres M. Lozano. NSD_atlas_of_hypothalamic_region](https://zenodo.org/records/3942115)，[原始研究](https://doi.org/10.1038/s41597-020-00644-6)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。使用其 MNI152 2009b 版本和配套标签表，保留 25 对原始分割。其中有 13 对下丘脑标签，另有乳头体、终纹床核、穹隆等邻近结构。本站在下丘脑导航中一并显示乳头体，因此默认可见 14 对。原始 CSV 中 51、52 的英文拼写保持原样，搜索可用正确拼写。核团的空间轮廓属于群体参考模板上的标注。
- **Allen Human Reference Atlas – 3D, 2020**　Ding SL, Royall JJ, Sunkin SM, Facer BAC, Lesnar P, Bernard A, Ng L, Lein ES (2020), Version 1.0.0, RRID:SCR_017764. © 2019 Allen Institute for Brain Science. [官方说明和使用条件](https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。补充 41 个标签，其中 38 个按左右侧展示，第三脑室、第四脑室和中脑导水管保留单个模型。涵盖下丘脑四区、嗅觉结构、杏仁核、海马、尾状核、丘脑、脑干、楔前叶和扣带回后部等。扣带回后部为后扣带皮层的宏观参照，不能直接等同于特定的细胞构筑区。海马头、体、尾沿长轴划分，不能和 CA 各区一一对应。
- 下丘脑的学习层级参考[图谱作者的分区表](https://zenodo.org/records/3942115/files/Estimated_volumes_of_hypothalamus_proper_its_divisions_and_nuclei.csv)和 [UTHealth 教材](https://nba.uth.tmc.edu/neuroscience/s4/chapter01.html)。选择 Neudorfer 查看核团，选择 Allen 查看较大的分区，选择 CIT168 查看旧版下丘脑和乳头核。不同来源的分区不一定精确嵌套，不做相加、相减或边界推断。某些同名结构在图谱中仅有局部分割。
- 没有独立分割的亚核仍可打开层级与知识卡，例如内、外侧缰核。不会用整个缰核或附近坐标替代。其他未覆盖结构可通过页面「仅层级」标记辨认。

## 复现与校验

从上面的 Zenodo 记录下载 `MNI152b_atlas_labels_0.5mm.nii.gz` 和 `Volumes_names-labels.csv`，另下载 Allen 的 [annotation_full.nii.gz](https://download.alleninstitute.org/informatics-archive/allen_human_reference_atlas_3d_2020/version_1/annotation_full.nii.gz) 和 [voxel_count.csv](https://download.alleninstitute.org/informatics-archive/allen_human_reference_atlas_3d_2020/version_1/examples/voxel_count/voxel_count.csv)。将四份文件放在同一目录，安装 NumPy、SciPy 和 nibabel，运行 `python scripts/build-subregions.py 数据目录`。

构建脚本验证四份输入的 SHA-256。Neudorfer 按标签表保留侧别。Allen 双侧标注按体素中心的 MNI X 坐标切分，负值为左，零及正值为右，中线腔隙不拆分。这是显示切分，不能用于估计左右体积差异。两套来源的体素边长均为 0.5 mm。沿用项目的暴露体素面提取及四轮 Taubin 平滑，应用来源仿射矩阵，顶点以 0.05 mm 量化。未按其他图谱平移或变形，平滑不会提高数据分辨率。细小结构可能出现棱角、分离的小片或相互遮挡。图谱只供空间学习，不能用于个体定位。

[补充索引](data/subregions.json)记录每个标签、体素数、显示包围盒和文件校验值。原始数据的以上变换所得网格均按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 共享。使用 `node scripts/validate-subregions.mjs` 核对几何、侧别、层级和检索。
